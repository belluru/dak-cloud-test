---
name: dak-connectors
description: Explains which Google Cloud connector a task needs and how to connect it. Use when a BigQuery, Spanner, AlloyDB, Cloud SQL, Managed Service for Apache Spark (Dataproc), Knowledge Catalog, Cloud Storage, Bigtable, Firestore, Dataform, Managed Airflow, or Dataflow tool is missing; when a connector call fails with 400, 401, or 403; when another skill calls for gcloud, bq, or Application Default Credentials and they are not signed in, as on claude.ai; or when the user asks how to set up these connectors.
license: Apache-2.0
metadata:
  version: v1
---

# Google Cloud connectors

This plugin reaches Google Cloud through remote MCP connectors, using the user's
own Google account. On claude.ai they sign in to each service. In Claude Code the
connectors use their `gcloud` sign-in.

## Use connectors in place of local tools

Other skills in this plugin often show `gcloud`, `bq`, or `gsutil` commands. On
claude.ai the user's Google Cloud credentials are not available to those
commands. When they are not signed in:

1.  Look for a connector tool that does the same job, and use it. For example,
    run SQL with the BigQuery connector instead of `bq query`.
2.  If no connector tool covers the step, give the user the exact command to run
    in their own terminal, and say what output you need back.
3.  Never ask the user to paste an access token, key file, or password into the
    chat, and never invent results.

## Connectors

Connector           | Service                          | URL
:------------------ | :------------------------------- | :--
`dak-bigquery`      | BigQuery                         | `https://bigquery.googleapis.com/mcp`
`dak-spanner`       | Spanner                          | `https://spanner.googleapis.com/mcp`
`dak-alloydb`       | AlloyDB for PostgreSQL           | `https://alloydb.googleapis.com/mcp`
`dak-cloudsql`      | Cloud SQL                        | `https://sqladmin.googleapis.com/mcp`
`dak-spark`         | Managed Service for Apache Spark | `https://dataproc.googleapis.com/mcp`
`dak-kc`            | Knowledge Catalog                | `https://dataplex.googleapis.com/mcp`
`dak-gcs`           | Cloud Storage                    | `https://storage.googleapis.com/storage/mcp`
`dak-bigtable`      | Bigtable (admin)                 | `https://bigtableadmin.googleapis.com/mcp`
`dak-bigtable-data` | Bigtable (data)                  | `https://bigtable.googleapis.com/mcp`
`dak-firestore`     | Firestore                        | `https://firestore.googleapis.com/mcp`
`dak-dataform`      | Dataform (us-central1)           | `https://dataform.us-central1.rep.googleapis.com/mcp`
`dak-composer`      | Managed Airflow (us-central1)    | `https://composer.us-central1.rep.googleapis.com/mcp`
`dak-dataflow`      | Dataflow (us-central1)           | `https://dataflow.us-central1.rep.googleapis.com/mcp`

## Connect a service

First work out where the user is running Claude, then give only the steps that
apply.

### In Claude Code

1.  Have the user run `gcloud auth application-default login`.
2.  Have them reconnect the connector from `/mcp`, then retry the task.

If calls fail with a quota project error, have them run
`gcloud auth application-default set-quota-project PROJECT_ID` and reconnect.
Connectors in Claude Code do not need an OAuth client ID.

### On claude.ai

Name only the connector the task needs. Tell the user to open this plugin's
**Connectors** tab, connect it, and sign in with the Google account that has
access to their project. Then retry the task.

If Claude asks for an OAuth client ID and secret, someone with access to a
Google Cloud project needs to create them once:

1.  In the Google Cloud console, open **Google Auth Platform > Clients > Create
    client** and choose **Web application**.
2.  Add `https://claude.ai/api/mcp/auth_callback` as an authorized redirect URI.
3.  Enter the client ID and secret in the connector's own settings, never in the
    chat. On Team and Enterprise plans, an Owner does this for the organization.

## Fix a failed call

*   **400 with `Header mismatch`**: the region header was not sent. Reconnect the
    connector so its tool list refreshes, then retry once. If it fails again,
    tell the user the connector cannot currently make this call.
*   **401**: the sign-in is missing or expired. Follow the steps above again.
*   **403**: the account lacks an IAM role, or the service's API is not enabled
    in the project. Report the permission named in the error.
*   **Resource not found in Dataform, Managed Airflow, or Dataflow**: these
    connectors only reach `us-central1`. For another region, the user can add a
    custom connector with their region in the URL.
