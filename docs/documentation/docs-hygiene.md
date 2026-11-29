## What it does

`docs-hygiene` keeps hand-written docs from drifting away from the code: all open work in one ranked plan file, each count in exactly one grep-able state line, docs updated in the same commit as the facts they quote, and one index that gives every docs file a verdict.

## When to reach for it

The agent reaches for it when you write or review docs, plans or handoffs, or when a doc quotes counts, dates or file lists. You can also type `/docs-hygiene`.

## Common questions

**Does it generate docs?**

No. It keeps hand-written docs honest; generate what can be generated, and follow these rules for the rest.

## It's working if

- No doc quotes a number that a command can print instead.
- A commit that changes a fact changes every doc that quotes it.
