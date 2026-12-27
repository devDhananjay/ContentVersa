# Crashes and stability

The catalog crawler records HTTP status, unfinished responses, and render evidence separately from interactive results. The controlled browser test collects page errors and same-origin 5xx responses. The HTML-stream timeout finding came from a response that sent HTTP 200 and content but left the market-strip Suspense boundary open when its upstream stalled. [Route evidence](ROUTE_RESULTS.jsonl) · [Browser evidence](evidence/browser-checks.log) · [Market timeout retest](evidence/market-timeout.log)

Repeated media processing, concurrent high-load scenarios and prolonged offline/online recovery still need coverage.
