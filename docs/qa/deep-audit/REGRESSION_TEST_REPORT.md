# Regression suites

The new CI workflow runs locked dependency installation, lint, type checking, the production build, catalog/engine fixtures, disposable-database authentication and PDF APIs, browser smoke, inspected file outputs, and Versie contract checks. A separate job checks the production dependency audit for critical advisories. Workflow execution in GitHub Actions remains pending the first push or PR.

See the [functional evidence summary](FUNCTIONAL_TEST_REPORT.json) for per-tool outcomes, the [bug tracker](BUG_TRACKER.csv) for retests, and the [audit guide](COMPLETE_WEBSITE_AUDIT.md#reproduce) for local commands.
