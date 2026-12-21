# A grade calculator for the school coding club

The club needs a helper that averages marks on a 0–100 scale and decides whether the result meets the 50-point pass mark. Run python -m unittest -v from this directory. The implementation needs only Python's standard library.

## Git and CI exercise

Clone the repository. Create a branch with git switch -c feature/boundary-tests, change a test and inspect git diff. Stage it with git add, commit with a meaningful message, then git push -u origin feature/boundary-tests. Open a pull request and inspect its checks. A partner can fetch the branch, review the rule at exactly 50, and request a change. To practise a conflict, modify the same rule on two practice branches, merge the first, pull the new main into the second, resolve the conflict against the agreed test, then stage, commit and push. Keep this exercise on practice branches.

The checkpoint workflow compiles the module, checks style with pycodestyle and runs the tests on each push and pull request. The Actions check reports success or failure against the commit. Contributors can subscribe to Actions notifications in GitHub. A passing check means the recorded cases passed on that commit.

## QA report

Four test methods cover the ordinary average, pass/fail boundary, endpoints and invalid inputs. Subtests include an empty list, Boolean, string, non-finite value and scores outside the supported range. The boundary test uses the unrounded value, so 49.99 cannot pass because of display rounding. A code inspection caught an easy Python trap: bool is an int subclass. Restricting the input types prevents True from counting as one mark. Build and test results are available from the workflow run for the exact revision. No independent classmate review is claimed.

## Reflection on the implementation

Choosing what to test was harder than writing the averaging function. An example with two ordinary scores only checks arithmetic. It does not tell a student what happens at the pass mark or when someone enters an impossible score. Writing the boundary examples first made the pass rule precise. It also exposed a distinction between storing the average and displaying it: rounding before comparison could turn a failing mark into a passing one.

The continuous integration configuration keeps three questions separate. The compile step catches invalid Python, the style check identifies formatting issues, and the tests check behavior. A failure in one step gives a contributor a specific place to start. Running those checks on a pull request also ties the result to the version under discussion. A successful run from yesterday cannot establish that a new change still works.

Branches make it possible to revise an input rule without changing the version used by the rest of the club. A small diff makes review easier: a reviewer can compare the rule, the implementation and a focused test without reading the whole project. Automated checks cannot decide whether a borderline grade ought to pass. That decision belongs in a conversation about the requirement, followed by a test that records the team's choice. For a classroom exercise, that link between a human decision and a repeatable check is more instructive than the size of the application.

## Merge conflict record

Two branches were cut from the same commit on main and changed the same return line in gradebook.py. [PR #2](https://github.com/MartinDevOnCall/gomycode-engineering-checkpoints/pull/2) moved the pass rule into a PASS_MARK constant and was merged first. [PR #3](https://github.com/MartinDevOnCall/gomycode-engineering-checkpoints/pull/3) gave the pass flag its own variable, and GitHub then reported that the branch had conflicts that must be resolved.

The resolution keeps both changes: `passed = average >= PASS_MARK`. The merge commit is on the PR #3 branch and the coursework checks run against it. PR #3 is left open for a classmate to review before it is merged.
