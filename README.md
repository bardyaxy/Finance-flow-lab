# Finance Flow Lab

## [Play Finance Flow Lab](https://bardyaxy.github.io/Finance-flow-lab/)

Anyone with the link can open it, and no sign in is needed. What you enter stays in your own browser. GitHub Pages serves the `main` branch, so a merged change goes live within a few minutes.

Prepare a customer call using company notes, selected filing excerpts and a map of who depends on whom.

## Prepare a call

The steps across the top are the whole job: **Notes**, **Map**, **Call plan**, **Practice**. Lessons on how money moves are under **Learn the basics**.

1. The app opens on a fictional example, Harbor Goods. Choose **Add your customer** to start your own.
2. Add one fact per line. Try “Accounting matches card statements by hand every Friday.” Add “Procurement reports to the CFO” to move that team in the org chart. Put assumptions in the separate box.
   Set the **company size** and **industry** to start from a team that fits. A headcount in your notes, such as “We have 14 employees,” picks the size for you. Open **Who is on the team?** to untick roles the company does not have, choose who does that work instead, add names or add a role. The map, questions and call plan follow. The starting teams are examples, so check them with the customer.
3. Use **Import file** to review a text PDF, HTML filing, Markdown, CSV, SRT transcript or plain text file. Select the passages to keep, then tap **Build my map**. Search the document for a term if the suggested excerpts miss something.
4. Tap a box and check the source. Light red means a reason to ask. Solid red means a confirmed problem, which takes your own explicit decision and supporting note. Amber means a clue. Blue marks the person the work reaches next. Purple means the note needs an owner. Green means the process appears to work or a customer ruled out the issue.
5. Use **Next topic** to go through the map one topic at a time. The last topic leads to the call plan. Switch between **What to ask** and **Org chart**. The first shows possible paths for work. The second starts with 27 example roles, or fewer once you set a company size. **Edit team** changes who is on it. It also lets you change reporting lines or add a role. A note such as “The Retail Director reports to the COO” adds that role for you. Use the selector to see all roles, focus on one person or choose a different topic.
6. Select **Record their answer** after a conversation. The map reads the answer as well. If the customer says one thing is fine and mentions a different problem, that problem gets its own topic and the map takes you to it. A new source can reopen a prior decision. Select **Call plan** for a short view with the top three topics and one question each. **Full plan** lays the call out in five steps. Copy it, save it as text or print it.

## Track Ramp products

1. On the map, choose **Products**, then **Record products**. Mark what the account has and say where that comes from. Leave the rest as not checked.
2. Pick a product to see the evidence from your notes, what is still unknown and one question to ask. **Fix first** means they already have it and something is wrong. **Ask first** means the notes touch work it supports. **No signal** means there is no reason to bring it up.
3. **Worth raising** appears only when the customer has confirmed the problem and you have recorded how they work today, what it costs them and why the product would help. Not having a product is never treated as a reason. New evidence reopens your decision.

The product details were read from Ramp's public pages in December 2026. Plans change, so confirm them before a call. Each product links to its page.

## How to interpret it

Local rules match language against 24 workflows. The app suggests relationships for you to verify. The rules recognize wording, not meaning. In a check on 61 fictional customer lines they had not seen, they placed 32, marked 26 as **Check this note** and misread 3. Assign the marked ones yourself. A role assignment is an example until you verify it with the customer. **Move this note** lets you correct a match or supply a custom handoff. Filing language can be conditional, outdated or ambiguous. Check passages against the original, including the dates. Table layouts may lose context. Scanned documents need text recognition first.

Files are processed in your browser. Notes, selected passages, layouts and account changes are stored locally when storage is available. They are not synced between devices. Use a trusted device and remove customers under **Switch company** when finished.

## Practice one order

1. In **Order**, tap **Place the order**. There is $100 in the bank, but $30 is already spoken for.
2. In **Bill check**, switch between **Only 2** and **All 3**. What would convince Accounting that the bill is ready for approval?
3. In **Cash**, select **Payment cleared**. The bank balance is now $70. The purchase order and the invoice described the same $30.
4. Open **Meet the team** and choose **AP Specialist**. Ask who can confirm the delivery. Follow the question to the **Receiving Lead**.
5. Open **Cards** to try a separate example about an event purchase, receipts and the monthly close.

## How it works

Drag the background to pan. Pinch or use the zoom controls to change scale. Tap the percentage to fit the map or use the reset control to restore the starting layout. On a keyboard, use Tab to reach a step, Enter to select it and the arrow keys to move it.

The 15 fictional characters have different jobs, complaints and handoffs. Their responses are scripted. The optional Listen control uses browser speech synthesis where available. Open the Guide for definitions and references.

## Run locally

Download and extract the repository. You can open `index.html` directly for the map, exercises, HTML and text import. For PDF import, serve the folder from a local HTTP server with JavaScript module support. From the project root run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local app](http://127.0.0.1:8000/). There is no build step or API key. Run `node check.mjs` to test the matching, customer answer and product rules.

The original fictional profiles and some practice questions come from [Customer Lab](https://github.com/bardyaxy/customer-lab). The PDF reader uses [Mozilla PDF.js](https://github.com/mozilla/pdf.js), version 5.6.205, distributed under the [Apache 2.0 license](pdfjs/LICENSE.txt). The in app Guide links to further reading.
