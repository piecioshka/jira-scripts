# jira-scripts

🔨 Jira utility scripts

Create, read and update Jira issues straight from your terminal.

> [!IMPORTANT]
> Works with **Jira Server / Data Center** only. Jira Cloud is not supported, because it uses a different way of authorization and identifies assignees by account ID.

## Installation

Requires Node.js 18 or newer.

1. Clone the repo and install dependencies:

   ```bash
   cd ~/projects/ # or any workspace you use
   git clone https://github.com/piecioshka/jira-scripts.git
   cd jira-scripts
   npm install
   ```

2. Create a Personal Access Token on `https://<domain>/secure/ViewProfile.jspa`

3. Copy `.env.example` to `.env` and fill it in:

   | Variable           | Description                                                            | Required by      |
   | ------------------ | ---------------------------------------------------------------------- | ---------------- |
   | `JIRA_URL`         | Jira address without a trailing slash, e.g. `https://jira.example.com` | all commands     |
   | `JIRA_API_TOKEN`   | Personal Access Token                                                  | all commands     |
   | `JIRA_PROJECT_KEY` | Key of the project for new issues, e.g. `PROJ`                         | `new-jira-issue` |

4. Add `bin/` to your `PATH`:

   ```bash
   # Bash: add to `~/.bash_profile`
   export PATH="$HOME/projects/jira-scripts/bin/:$PATH"

   # Fish: add to `~/.config/fish/config.fish`
   set -gx PATH $HOME/projects/jira-scripts/bin/ $PATH
   ```

5. Restart the terminal and check the configuration with `get-jira-tokens` 🎊

## Commands

- `get-jira-issue <issue_id>` - Print issue details as JSON
- `get-jira-tokens` - Print all your Personal Access Tokens
- `new-jira-issue <title> [options]` - Create a new issue
- `update-jira-issue <issue_id> [options]` - Update an existing issue

Every command supports `-h, --help`. When something goes wrong, the error is printed on stderr and the exit code is `1`.

### new-jira-issue options

- `-d, --description <text>` - Issue description
- `-a, --assignee <username>` - Assignee username
- `-l, --labels <label1,label2>` - Comma-separated labels
- `-c, --custom-field <key=val>` - Custom field as `key=value` or `key:=json` (can be used multiple times)
- `-t, --issue-type <type>` - Issue type (default: Story)

**Examples:**

```bash
# Basic usage
new-jira-issue "Fix login bug"

# With description and assignee
new-jira-issue "Implement feature" -d "Add user authentication" -a "john.doe"

# With labels and custom issue type
new-jira-issue "Update documentation" -l "docs,urgent" -t "Task"

# With multiple custom fields
new-jira-issue "Story title" -c "customfield_10000=value1" -c "customfield_10001=value2"

# With a select list and a number (JSON values)
new-jira-issue "Story title" -c 'customfield_10002:={"value":"High"}' -c "customfield_10003:=5"
```

### update-jira-issue options

- `-s, --title <text>` - Issue title/summary
- `-d, --description <text>` - Issue description
- `-a, --assignee <username>` - Assignee username
- `-l, --labels <label1,label2>` - Comma-separated labels (an empty value removes all labels)
- `-c, --custom-field <key=val>` - Custom field as `key=value` or `key:=json` (can be used multiple times)
- `-t, --issue-type <type>` - Issue type

**Examples:**

```bash
# Update title
update-jira-issue PROJ-123 -s "New title"

# Update description and assignee
update-jira-issue PROJ-123 -d "Updated description" -a "jane.doe"

# Update labels and issue type
update-jira-issue PROJ-123 -l "bug,critical" -t "Bug"

# Update with custom fields
update-jira-issue PROJ-123 -c "customfield_10000=newvalue" -c "customfield_10001=another"
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for debugging, tests and code style.

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026
