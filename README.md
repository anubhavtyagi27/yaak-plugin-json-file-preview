# JSON File Preview

A Yaak template-function plugin for safely inserting file contents inside JSON
strings.

## Features

- Select or change the source file using Yaak's file picker.
- Preview Markdown files as rendered Markdown before sending the request.
- Escape quotes, backslashes, and newlines so the generated request remains
  valid JSON.

## Usage

Insert `${[ json.readFile(...) ]}` inside a JSON string:

```json
{
  "system_instruction": {
    "parts": [
      {
        "text": "${[ json.readFile(...) ]}"
      }
    ]
  }
}
```

Click the template function to select a file and open the **File Preview**
section to inspect its contents.
