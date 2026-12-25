# Contributing

## Structure

- `bin/` - one file per command: options, usage and the request payload
- `shared/cli.js` - reading `.env`, printing the usage and errors
- `shared/__shared.js` - HTTP requests and parsing custom fields
- `test/` - tests which run the commands against a fake Jira server

## Tests

```bash
npm test
```

## Code style

```bash
npm run format:check
npm run format
```

## Debugging

Set the `DEBUG` environment variable to print every request with its payload:

```bash
DEBUG="jira-scripts:*" get-jira-issue <issue_id>
```
