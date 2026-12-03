# AI Service Layer

Placeholder for the AI service layer described in the spec (`React → Node.js API → AI Service → LLM Provider`).

This is implemented in **Phase 6** alongside AI document summarization, missing-data
detection, and the natural-language trial analytics assistant. The backend's
`/api/ai/*` routes will proxy to this service rather than calling an LLM
provider directly from the Node API.
