# Flaky test triage

The PR adds a spec with two Sauce Demo cart tests. It passes on the author's machine most of the time and fails randomly in CI. Below are the problems I found, ranked by how much they hurt, the review comments I would leave on the PR, and a pointer to the fixed spec in tests/triage/cartprice.spec.ts.

One note before the list. I could not run the original spec against the live site, so the causes come from how Playwright works and from one Sauce Demo behaviour my own access control test relies on, which is that a logged out visitor gets sent to the login page. The last section shows how to confirm everything quickly.

## Problems, most serious first

1. Test 2 needs test 1, but every Playwright test gets a brand new browser. Test 2 opens the cart page with no login and no cart, lands on the login page, and waits until it times out for a price that never appears. Serial mode does not carry the browser over, it only skips test 2 when test 1 fails. If it passes on the author's machine, something local (a saved session in their config) is hiding this.

2. The shared variable cartCount. Test 2 ends by checking a number copied during test 1, not anything on the page, so it can never fail because checkout is broken. And if test 2 runs alone, for example on a retry or a shard, the variable is undefined and it fails for no reason.

3. count() right after the click. It reads once and does not wait, so it returns 0 when the badge has not been drawn yet. A fast laptop usually wins that race and a slow CI machine loses it, which is the random failure. It is also the wrong check, because it counts badge elements and not the number shown. A badge saying 5 would still pass.

4. The forced click on checkout with nothing checked after it. force skips the checks that apply to a real user, so the click can succeed on a button nobody could press. Since no assertion follows, the test never proves checkout started.

5. waitForTimeout(3000). It is a guess. Too short on a slow run, wasted time on a fast one. The click already waits for its target, so the pause adds delay and no safety, and it hides whether login actually worked.

6. The locators. The XPath needs the exact class string and the first position, so a new class, a different sort order or the problem_user account breaks it. After the first click the first button also says Remove.

7. textContent() then a string comparison. It reads once, does not retry and can include whitespace. The test also never says which product the price belongs to.

8. The login is typed into the test and the address and password are written in the code. It is slow, repeated, and against the repo rule that logins come from .env and a saved session.

9. Vague titles, no tag, and the old page.fill and page.click style. Small, but it hurts readability.

Problems 1 to 3 depend on state or speed that is different on a laptop and on a clean CI machine, which is why the spec passes locally and fails in CI. Problems 4 to 7 would not fail on their own, but they stop the test from telling the truth when something does go wrong.

## PR review

Thanks for picking up the cart flow. The idea is right: add an item, then check the cart and the price. Most of the comments below come down to one thing, which is to make each test stand on its own and let Playwright wait for the page instead of guessing.

Blocker: the serial mode line and the first line of test 2. Each test starts with a fresh browser, so the login and the cart from test 1 are gone. Test 2 ends up on the login page. How does it pass on your machine? My guess is a saved session in your local config. Let each test set up what it needs so it can run alone and in any order.

Blocker: let cartCount and expect(cartCount).toBe(1) at the end of test 2. This checks a number from another test, not the page, and it is undefined when test 2 runs alone. Please remove the variable and assert on the page, like the item in the cart and its price.

Blocker: cartCount = await page.locator('.shopping_cart_badge').count(). count() does not wait, so it gives 0 if the badge is late. That is your random CI failure. It also counts elements, so a badge showing 5 still gives 1. Try expect(badge).toHaveText('1'). It retries and checks the number a user sees.

Blocker: click('#checkout', { force: true }). Force skips the checks that make the click realistic, so this passes even if a real user could not press the button. Please remove it, and if the click only works with force, that is the bug to report. After the click, check which page you landed on.

Suggestion: waitForTimeout(3000). A fixed pause is a guess, and click already waits. What is missing is a check that login worked, such as the product list being visible, so a failed login fails right there with a clear message.

Suggestion: the XPath for the first button. It breaks when a class is added, when the order changes, and after the first click when the button says Remove. Pick the product by name and the button by its role, like the page objects in this repo.

Suggestion: textContent() and toBe('$29.99'). Use expect(locator).toHaveText('$29.99'), which retries and ignores extra whitespace, and say which product the price is for.

Suggestion: the typed login and hard coded address and password. Use the saved session fixture and the base URL from the config, so credentials stay in .env and the tests skip the login form.

Nit: start titles with Verify and say the outcome, for example Verify adding a product puts exactly one item in the cart. Add a @smoke or @regression tag. getByRole and locator().click() are the current style.

Praise: you checked the price and the count, not only that pages load. Keep that habit.

## The corrected spec

tests/triage/cartprice.spec.ts has two independent tests and runs as part of the saucedemo-ui project. Both start from the saved standard_user session. The product is chosen by name. The badge check uses verifyCartCount, which waits and reads the number shown. The price is checked with toHaveText, and the checkout click is a normal click followed by a check that the information page opened. There is no serial mode, no shared variable, no hard wait and no force.

## How to confirm

Save the original spec as tests/triage/original.spec.ts, but do not commit it.

Run test 2 alone with npx playwright test tests/triage/original.spec.ts -g "checkout shows". It fails on problems 1 and 2 even on a fast machine.

Stress problem 3 with npx playwright test tests/triage/original.spec.ts --repeat-each=20 --workers=4. Expect random failures in test 1.

Then run npx playwright test tests/triage --repeat-each=10 --workers=4 on the fixed spec. It should pass every time. I have type checked and linted it, but not run it on the live site yet.
