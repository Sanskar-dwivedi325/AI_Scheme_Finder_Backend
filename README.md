# SchemePortal

SchemePortal serves its existing website and scheme-search API from one Node.js 20+ process, which is supported by Embarko.

## Run locally

Set `GROQ_API_KEY` in your environment or in the ignored local `.env` file, then run:

```text
npm start
npm test
```

`GROQ_MODEL` is optional and defaults to `qwen/qwen3.8-27b`. For an Embarko deploy, add `GROQ_API_KEY` through the app's protected environment settings. Do not include `.env` in a deployment.
