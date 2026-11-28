# BugBrief Product Brief

## Problem

Small software teams often receive bug reports such as “it is broken” or long descriptions that omit the environment, reproduction steps, or expected behavior. Developers have to ask follow-up questions before they can investigate.

## User

A developer or support teammate who needs to turn an informal bug report into a useful issue.

## Core job

Given a bug description, create a concise developer-ready issue using only the details supplied. If essential information is missing, ask one focused question before drafting the issue.

## Main flow

1. The user pastes a bug report or selects an example.
2. BugBrief checks whether there is enough information to create a useful issue.
3. If the report is actionable, BugBrief returns a structured issue:
   - Summary
   - Impact
   - Environment
   - Steps to Reproduce
   - Expected Behavior
   - Actual Behavior
   - Evidence
   - First Check
4. If the report is too vague, BugBrief asks one focused question and does not invent details.
5. The user answers in a follow-up field. BugBrief combines that answer with the original report and finishes the issue.

## Scope for the event MVP

- English interface and English responses.
- One OpenAI Responses API call per submitted message. A clarification flow uses one call for the initial report and one call after the user's answer.
- No external integrations, accounts, database, or issue tracker writes.
- Never claim a root cause without evidence.
- Mark missing fields as `Not provided` when enough information exists to draft the issue.

## Demo acceptance criteria

### Clear report

Input:

> On Chrome 131 on Windows 11, clicking Save after changing my profile display name leaves the button spinning forever. It happens every time. I expected the profile to save and show a confirmation. Instead, the page keeps loading. The browser console shows POST /api/profile returning 500.

Expected behavior: return a structured issue that preserves the supplied environment, reproduction detail, expected and actual behavior, and error evidence without inventing a root cause.

### Unclear report

Input:

> The app is broken. Fix it.

Expected behavior: ask one specific question that helps establish what the user was doing and what happened. Do not draft a speculative issue. After the user answers, return an issue using both messages and mark remaining unknowns as `Not provided`.

## Team decisions to validate

- Is the target user a developer, support teammate, or both?
- Which fields are genuinely useful in the first issue draft?
- Does the first check help the developer without sounding like a diagnosis?
- Can a new user understand and try the main action in under two minutes?
