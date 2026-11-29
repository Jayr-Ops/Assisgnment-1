# AI usage

## Tools and what I used them for

I used Claude for this assignment. I worked with it through MCP servers, which gave it connected tools to write and run the Playwright framework in a project folder. Claude built the framework with me, wrote the automation test cases for Sauce Demo, Restful-Booker and TodoMVC, wrote the GitHub Actions workflow. I also used it to produce the test case spreadsheets. I gave the direction, read what it produced and asked for changes.

## Where the AI output was weak

The first version of the framework did not match the way I work. Claude built Stage 1 from a general structure, and it worked, but it was not the simple, flat style I use and I wanted a framework I could explain myself. I fixed that by giving Claude my own Orange HRM project as the reference: flat folders for pages, fixtures, hooks, constants and utils, small static helper classes, page objects that hold their own checks, and test titles that start with Verify. I asked it to rebuild Stage 1 in that style while keeping the structure as per my instructions, which are typed config, no hard waits and tags.

## Where it saved real time

The Restful-Booker part was a lot of repeated work: a typed client, response schemas, fixtures and twelve tests, including a fixture that deletes every booking it creates even when a test fails. Claude produced all of it in one pass. I did not want to trust it blindly, so it was checked. Claude ran the type check and lint, ran the whole API suite five times over with four workers, and got 60 of 60 passes. It then confirmed that no bookings were left behind, and forced a test to fail to show that the cleanup still ran. Claude reported the results back to me. These checks ran against a local copy of the service, because the live one could not be reached from there, so my next check is the first run of the pipeline against the real site.
