# Data Agent Kit (Cloud)

`dak-cloud` gives Claude data engineering skills for Google Cloud, plus remote
MCP connectors to the services themselves. The same plugin works on claude.ai
and in Claude Code, with no local server or hooks.

This is a modified fork of Google's
[Data Agent Kit plugin](https://github.com/GoogleCloudPlatform/data-agent-kit-plugin).
For other coding agents, use the original.

## Services

BigQuery, Spanner, AlloyDB, Cloud SQL, Managed Service for Apache Spark,
Knowledge Catalog, Cloud Storage, Bigtable, Firestore, Dataform, Managed Airflow,
and Dataflow. The Dataform, Managed Airflow, and Dataflow connectors reach
`us-central1` only.

## Get started on claude.ai

1. Add `https://github.com/belluru/dak-cloud-test` as a marketplace, then install
   **dak-cloud**.
2. Open the plugin's **Connectors** tab and connect the services you use.
3. Sign in with a Google account that has access to your project.

If a service asks for an OAuth client ID and secret, follow
[the connector setup steps](skills/dak-connectors/SKILL.md#on-claudeai).

## Get started in Claude Code

You need Node.js and the
[gcloud CLI](https://cloud.google.com/sdk/docs/install).

1. Sign in to Google Cloud and choose the project to bill for API quota:

   ```bash
   gcloud auth application-default login
   gcloud auth application-default set-quota-project PROJECT_ID
   ```

2. Install the plugin:

   ```text
   /plugin install dak-cloud --marketplace belluru/dak-cloud-test
   ```

3. Run `/mcp` to check that the connectors are connected.

## Example prompts

- "Which BigQuery datasets are in my project, and which tables are largest?"
- "Find datasets about customer orders in Knowledge Catalog and show their
  columns."
- "List my failed Spark batches in us-central1 and explain the most recent
  failure."
- "Write a dbt model that deduplicates `raw.orders` by order ID."

## What the plugin sends and runs

- **Connectors** send your requests, such as SQL and resource names, to Google
  Cloud endpoints under `googleapis.com`. Calls run with your own Google Cloud
  permissions and can incur charges in your project. See
  [Google's privacy policy](https://policies.google.com/privacy).
- **Sign-in in Claude Code:** `scripts/google-auth-headers.js` asks your `gcloud`
  CLI for a short-lived access token each time a connector connects. Claude Code
  sends it only to that connector's `googleapis.com` address. The script makes no
  network requests itself and saves nothing. claude.ai does not run it.
- **Skill scripts** run only when a task needs them. Some call Google Cloud APIs
  with credentials from a signed-in `gcloud`; on claude.ai those credentials are
  not available.
- **Some skills install tools** when you agree to it, such as Python packages or
  the `@google-cloud/kcmd` command-line tool for Knowledge Catalog.
- The plugin has **no hooks and collects no usage statistics**.

## Troubleshooting

- **A tool is missing:** connect that service from the **Connectors** tab.
- **401, or a connector shows as failed in Claude Code:** run
  `gcloud auth application-default login`, then reconnect it from `/mcp`.
- **401 on claude.ai:** reconnect the service and sign in again.
- **403:** ask your Google Cloud administrator for the IAM role named in the
  error, and check that the service's API is enabled.

Report problems in
[GitHub issues](https://github.com/belluru/dak-cloud-test/issues).

## Changes from the original

- Connectors point straight to Google's remote MCP servers instead of going
  through the local proxy. In Claude Code, a small script gets the access token.
- Removed the local notebook server, telemetry and setup hooks, the `dak-setup`
  and `resolving-mcp-region-configs` skills, and the Antigravity, Codex, and
  Agent Plugins manifests.
- Added the `dak-connectors` skill, and edited `gcp-spark-observability` and
  `google-cloud-storage-basics` to match what this plugin includes.

## License

[Apache 2.0](LICENSE). Original work copyright Google LLC.
