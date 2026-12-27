# File download testing

Browser fixtures inspect actual downloaded files. The output suite reads JPEG bytes, verifies a 20,000-byte preset, decodes image dimensions, validates ZIP integrity with `unzip -tq`, checks both entries, and reopens the compressed PDF. Chromium produced an 18,671-byte JPEG at 390 px. WebKit produced a 19,756-byte JPEG at 320 px. An actual 192×192 HEIC converted to a decodable JPEG in a separate WebKit fixture. The guest quota is exercised separately through the real local HTTP endpoint. The browser format checks use an isolated quota response to focus on generated-file behavior. [File workflow cases](evidence/tool-workflows.json) · [Output suite](evidence/file-outputs.log) · [Quota test](evidence/api-after.log)

Per-format download cancellation, repeated downloads, browser/device association and signed-in provider-backed exports are pending.
