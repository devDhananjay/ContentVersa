# File upload testing

The synthetic browser workflows include local single and multi-file PDF/image inputs, edited AcroForm fields, preview, conversion and mask operations. The PDF extraction HTTP suite verifies a Unicode filename, ordered text, no file, empty file, extension/body mismatch, corrupt PDF, textless PDF, page limits, malformed requests and the upload size boundary. The exact browser operations and results are indexed by path. [Browser workflow evidence](evidence/tool-workflows.json) · [API evidence](evidence/api-after.log)

Exhaustive MIME, Unicode filename, replacement, cancellation, interrupted upload, drag and drop, protected documents and per-tool size tests remain pending. Google Drive, S3 and real account uploads require a separately configured staging integration.
