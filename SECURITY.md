# Privacy and security

**This album is public when you share it.** The name prompt selects a starting collection. Anyone with the files can read the name, greeting, card pictures, notes, quantities, prices and sources. A view link shows a name and counts. It includes the edits made when it was created. An owner link also follows changes to the published collection. Anyone can forward the link. Download a backup to save the exact counts.

Use a nickname on a shared computer. The album reopens the last binder and includes its name in the browser tab. Switching names leaves earlier binders on that device. Anyone using the same browser profile may be able to open them. A shared address can stay in browser history. The link encodes edits in readable form.

The site needs no password, API key, account or database. Edits live in that browser. Treat downloaded backups like personal files. Your coding agent may send files to its provider. Check its settings before giving it family photos.

## Before committing or uploading

- Use a display name and neutral photo names such as `page1.jpg`. Frame names can appear in the source repository. Inspect crops and puzzle art for faces, addresses, reflections, handwriting and location details. Get permission for anything you share.
- Keep originals in `originals/`. Keep notes, browser backups, review sheets and logs in `private/`. Keep access tokens and signing keys outside this project. Use your Git client’s sign-in process. Never paste credentials into a URL, issue, chat, screenshot or test.
- Run `npm run check:public` with Node.js 22.12 or later. It checks the site file list, links and common private fields in collection records, tracked files covered by this project’s ignore rules, the generated catalogue and sales data, and the expected card crops. It rejects extra image chunks in the WebP crops. If it reports an unexpected folder entry, check for hidden files there too. The check cannot interpret image contents or detect every secret.
- Inspect `git status --short` and `git diff --cached` before committing. If the check reports a tracked ignored file, inspect `git ls-files -ci --exclude-from=.gitignore` locally. Adding an ignore rule leaves previously committed files in history. Check the history of each branch before publishing.
- Review the author and committer emails on both branches. Use a GitHub no-reply address for new commits if you want your email to stay private. Publish only the intended branches. A mirror push can include local archives and unrelated history.
- For an additional local scan, use [Gitleaks](https://github.com/gitleaks/gitleaks) with redaction. Review any findings privately. These commands scan Git history and staged content. They do not upload files.

```sh
gitleaks git --redact=100 --ignore-gitleaks-allow --log-opts="--all --full-history -m" .
gitleaks git --redact=100 --ignore-gitleaks-allow --staged .
```

## If something private was published

Stop publishing. Tell the owner privately. For an exposed credential, have its issuer revoke or rotate it promptly and review recent use. Removing the latest file alone leaves the old value in history. Follow [GitHub’s guidance on exposed secrets](https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret). Coordinate any history cleanup with the repository owner.

For a privacy or security report, use **Security → Report a vulnerability** if the repository offers it. Otherwise contact the maintainer privately. Give the affected version, path and a description with sensitive details removed. Never put personal records or a real credential in a public issue.
