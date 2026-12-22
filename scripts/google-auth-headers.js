#!/usr/bin/env node
/**
 * Prints the HTTP headers Claude Code needs to call a Google Cloud MCP server.
 *
 * Claude Code runs this once per connector (see "headersHelper" in .mcp.json).
 * claude.ai does not run it; users sign in from the Connectors tab instead.
 *
 * It asks the user's own gcloud CLI for a short-lived access token and prints
 * it to Claude Code, which sends it only to that connector's URL. The script
 * makes no network requests itself and saves nothing.
 *
 * With no gcloud sign-in it prints {}, so the connector stays signed out.
 */
'use strict';

const {execFileSync} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const LOGIN_HINT =
    'Run "gcloud auth application-default login", then reconnect from /mcp.';

/** Only Google Cloud endpoints may receive a Google token. */
function isGoogleEndpoint(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
        url.hostname.endsWith('.googleapis.com');
  } catch {
    return false;
  }
}

/** Returns an Application Default Credentials token from gcloud. */
function getAccessToken() {
  const isWindows = process.platform === 'win32';
  return execFileSync(
             isWindows ? 'gcloud.cmd' : 'gcloud',
             ['auth', 'application-default', 'print-access-token', '--quiet'], {
               encoding: 'utf8',
               shell: isWindows,  // Windows can only start .cmd files in a shell.
               stdio: ['ignore', 'pipe', 'pipe'],
               timeout: 9000,  // Claude Code stops this script after 10 seconds.
             })
      .trim();
}

/** Returns the project to bill for API quota, or '' if none is set. */
function getQuotaProject() {
  if (process.env.GOOGLE_CLOUD_QUOTA_PROJECT) {
    return process.env.GOOGLE_CLOUD_QUOTA_PROJECT.trim();
  }
  const configDir = process.env.CLOUDSDK_CONFIG ||
      (process.platform === 'win32' ?
           path.join(process.env.APPDATA || '', 'gcloud') :
           path.join(os.homedir(), '.config', 'gcloud'));
  const file = process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      path.join(configDir, 'application_default_credentials.json');
  try {
    // Read only the project name; the credentials in this file are not used.
    return JSON.parse(fs.readFileSync(file, 'utf8')).quota_project_id || '';
  } catch {
    return '';
  }
}

function main() {
  if (!isGoogleEndpoint(process.env.CLAUDE_CODE_MCP_SERVER_URL)) {
    console.error('Not a Google Cloud MCP server, so no token was requested.');
    process.exit(1);
  }

  const headers = {};
  try {
    headers.Authorization = `Bearer ${getAccessToken()}`;
    const project = getQuotaProject();
    if (project) headers['X-Goog-User-Project'] = project;
  } catch (error) {
    const reason = error.code === 'ENOENT' ? 'The gcloud CLI was not found.' :
        error.code === 'ETIMEDOUT' ? 'gcloud took too long to respond.' :
                                     'gcloud is not signed in.';
    console.error(`${reason} ${LOGIN_HINT}`);
  }
  console.log(JSON.stringify(headers));
}

main();
