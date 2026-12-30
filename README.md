# BriefReady

**Ai Avengers · HackTheFuture Hackathon · Round 2**

[Try the live demo](https://briefready-avengers.onrender.com/)

BriefReady helps freelancers turn a client message into a project brief. Review the original quotes, separate requirements from open decisions, and copy questions to share with the client.

## Quick start

Open dist/index.html in a modern browser or serve dist as a static website. Run node test.cjs for classification and workflow checks. No installation, database, API key or build is required.

## Judge walkthrough

Choose Bakery website. Review the source next to the results. Select a quote to highlight it. Check that payments are excluded. Open Client questions and record “Home and Menu” as a client-confirmed reply to the page names question. The next question takes its place. Edit, copy or print the brief. Compare a later message in Scope changes before accepting any new work.

## Design and limits

The developer is the operator. The client communicates through their usual channel. No email or chat is sent by this website. Browser memory holds the pasted request and the edits until refresh or reset. Copy the brief before leaving. PDF export uses the browser print dialog. Copy requires browser clipboard permission or manual selection.

review-v3.js uses English phrase patterns, source positions, exclusion and uncertainty cues, project-specific gap checks and weighted prioritisation. workspace-v4.js renders the original message, editable decisions, question draft and checklist. The readiness percentage measures recorded decisions only. Check every finding against the client's message. Complex language, dates, unfamiliar features and compound instructions can be missed or misclassified. Correct details or add unsupported items manually. Only checkable items marked confirmed become tasks.

## Chat and scope changes

Click Ask BriefReady during typing or after analysis. Ask “Are payments included?” or “What is missing?”. The local assistant matches English topics and can miss complex questions. Copy for ChatGPT includes project context, recent chat and the question. Check the text for confidential details before pasting it elsewhere. Nothing is sent to a client.

In Scope changes try “Can we also add login and a payment gateway?” on the original bakery sample. Compare scope. Confirm Login then Payments only if agreed. In the automated example readiness moves from 42% to 26% with two new decisions, then to 31% and 40%. Payment provider is now an open question. Why? shows the breakdown. Rejected changes create no tasks. The score measures how many weighted decisions have been resolved.

## Server release

From the repository root, install Python 3.11+ and run `python -m pip install -r requirements.txt`, then `python -m flask --app app run`. Run `python -m pytest -q` for server checks including consent, simulated Responses API success, rate limit and timeout. Run `node test.cjs` on Node 18+ for the workflow tests. Automated checks use fictional examples and mocked model responses. No user study is claimed.

The public demo serves the static files in `dist/`. The existing Render build extracts `BriefReady-Render (3).zip` before publishing. Keep this archive until the build is switched to use the source files directly. Changes to the individual files alone will not update that deployment.

For a new static deployment, publish `dist/` directly. For a Python service, build with `pip install -r requirements.txt` and start with `gunicorn -w 1 --threads 4 -t 60 -b 0.0.0.0:$PORT app:app`. The server health check is `/health`.

Static hosting supports local answers and manual ChatGPT prompts. On Flask, optional OpenAI Responses API chat uses gpt-4.1-mini by default. Configure OPENAI_API_KEY as a server secret and ENABLE_OPENAI=1 only if you agree to API usage charges. OPENAI_MODEL is optional. Never commit a key. After enabling, users must also select the OpenAI checkbox before asking. The server forwards context and the question with store=false. Use fictional data. The public demo has no login. Limits of 8 calls per minute and 120 per day are shared and reset on process restart. These limits do not guarantee a spending cap. Leave disabled for free-only hosting.

DM Sans is bundled under the SIL Open Font License. Analysis uses local rules without a training dataset. The earlier portal used Gemini and SQLAlchemy. This release uses neither.

## Team responsibilities

- Swarali Moykhede led product planning and workflow review.
- Atharv Chougale worked on the interface and review controls.
- Gayatri Londhe worked on requirement classification and prioritisation.
- Yashh Methe worked on testing, issue reporting and documentation.

ChatGPT assisted with implementation, debugging, test preparation and documentation. The sample requests are fictional.
