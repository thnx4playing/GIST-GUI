# GIST Manager

A beautiful desktop application for managing GitHub GISTs with an intuitive GUI. Built with Electron, React, TypeScript, and TailwindCSS.

## Features

- 🔐 **Secure Authentication** - Store your GitHub Personal Access Token securely
- 📋 **Manage GISTs** - View, select, and mass delete your existing GISTs
- 📁 **Folder Upload** - Upload entire folders with all files as individual secret GISTs
- 📄 **Multi-File Upload** - Select multiple files from different folders and upload them as separate GISTs
- 📝 **Path Metadata** - Automatically appends file path and upload timestamp to each GIST
- 🔗 **RAW URL Display** - Copy individual or all RAW GIST URLs after upload
- 🔒 **Secret by Default** - All uploaded GISTs are created as secret (private)

## Prerequisites

- Node.js 18+ and npm
- A GitHub Personal Access Token with `gist` scope

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Development Mode**
   ```bash
   npm run electron:dev
   ```
   This will start the Electron app in development mode with hot reload.

3. **Build for Production**
   ```bash
   npm run build
   ```
   This will compile TypeScript, build the renderer, and create distributable packages using electron-builder.

## Getting Your GitHub Token

1. Go to [GitHub Settings > Developer settings > Personal access tokens > Tokens (classic)](https://github.com/settings/tokens)
2. Click "Generate new token (classic)"
3. Give it a descriptive name (e.g., "GIST Manager")
4. Select the `gist` scope
5. Click "Generate token"
6. Copy the token (it starts with `ghp_`)
7. Paste it into the GIST Manager app when prompted

## Usage

### Authenticating

On first launch, you'll be prompted to enter your GitHub Personal Access Token. The token is stored securely using `electron-store` and will be remembered for future sessions.

### Managing GISTs

- Click "Manage GISTs" to view all your existing GISTs
- Use checkboxes to select multiple GISTs
- Click "Delete Selected" to mass delete selected GISTs
- Use the refresh button to reload your GIST list

### Uploading Files

1. **Upload a Folder:**
   - Click "Upload Files" tab
   - Click "Select Folder"
   - Choose a folder to upload
   - Click "Upload Folder as GISTs"
   - All files in the folder (excluding common build directories) will be uploaded as separate secret GISTs

2. **Upload Multiple Files:**
   - Click "Select Files"
   - Choose multiple files (can be from different folders)
   - Click "Upload [N] File(s) as GISTs"
   - Each file will be uploaded as a separate secret GIST

3. **View Upload Results:**
   - After upload, scroll down to see the "Upload Results" section
   - Each GIST shows its filename and RAW URL
   - Click the copy button to copy individual RAW URLs
   - Click "Copy All URLs" to copy all RAW URLs at once

## Path Metadata

Each uploaded file automatically includes metadata at the top:
```
// Path: folder/subfolder/file.js
// Uploaded: 2024-01-15T10:30:00.000Z

[original file content]
```

## Project Structure

```
gist-manager/
├── src/
│   ├── main/           # Electron main process
│   │   ├── index.ts    # Main process entry
│   │   ├── gist-service.ts  # GitHub API integration
│   │   └── file-service.ts  # File operations
│   ├── preload/        # Preload scripts (IPC bridge)
│   ├── renderer/        # React UI
│   │   ├── components/  # React components
│   │   ├── lib/         # Utilities and store
│   │   └── App.tsx      # Main app component
│   └── shared/          # Shared types
├── package.json
└── vite.config.ts
```

## Tech Stack

- **Electron** - Desktop app framework
- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TailwindCSS** - Styling
- **Zustand** - State management
- **Octokit** - GitHub API client
- **electron-store** - Secure credential storage

## Building for Distribution

The app uses `electron-builder` to create distributables. After building:

```bash
npm run build
```

Packages will be created in the `dist` directory.

## License

MIT

