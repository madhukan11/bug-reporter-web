# AI-Powered Bug Reporter

A Next.js web application that uses AI to analyze screenshots and automatically generate structured bug reports for Jira.

## Features

- **Screenshot Analysis**: Upload screenshots and let AI analyze visual bugs
- **Automated Report Generation**: Generate structured bug reports with title, description, steps, severity, etc.
- **Jira Integration**: Automatically create Jira tickets with attached screenshots
- **Settings Management**: Configure Groq AI and Jira API connections
- **Responsive UI**: Clean, modern interface built with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **AI Vision**: Groq API (Llama 4 Scout model)
- **AI Text Generation**: Groq API (Llama 4 Maverick model)
- **Bug Tracking**: Jira REST API v3
- **Hosting**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- Groq API key
- Jira account with API token

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd bug-reporter-web
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.local.example .env.local
```

4. Update `.env.local` with your API keys and Jira configuration.

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Configuration

### Groq API Setup

1. Sign up at [Groq Console](https://console.groq.com/)
2. Generate an API key
3. Add it to `.env.local` as `GROQ_API_KEY`

### Jira Setup

1. Go to your Atlassian account settings
2. Generate an API token
3. Configure the following in `.env.local`:
   - `JIRA_BASE_URL`: Your Jira instance URL (e.g., https://yourcompany.atlassian.net)
   - `JIRA_EMAIL`: Your Atlassian account email
   - `JIRA_API_TOKEN`: The generated API token
   - `JIRA_PROJECT_KEY`: The project key where tickets will be created

## Usage

1. **Configure Settings**: Visit `/settings` to configure your Groq and Jira credentials
2. **Upload Screenshot**: Drag and drop a bug screenshot onto the upload area
3. **Add Notes**: Optionally add additional context in the notes field
4. **Generate Report**: Click "Analyse and Generate Report" to let AI analyze the screenshot
5. **Review & Edit**: Review the generated bug report and make any necessary edits
6. **Create Ticket**: Click "Create Jira Ticket" to push the report to Jira with the screenshot attached

## API Routes

- `POST /api/analyze-screenshot` - Analyzes uploaded screenshot using Groq vision model
- `POST /api/generate-report` - Generates structured bug report from analysis
- `POST /api/create-jira-ticket` - Creates Jira issue with report and screenshot
- `POST /api/test-groq` - Tests Groq API connection
- `POST /api/test-jira` - Tests Jira API connection

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── analyze-screenshot/route.ts
│   │   ├── generate-report/route.ts
│   │   ├── create-jira-ticket/route.ts
│   │   ├── test-groq/route.ts
│   │   └── test-jira/route.ts
│   ├── page.tsx                    # Main upload UI
│   └── settings/page.tsx           # Settings page
├── components/
│   ├── DropZone.tsx                # File upload component
│   ├── BugReportForm.tsx           # Editable bug report form
│   ├── SettingsForm.tsx            # API configuration form
│   └── StatusBanner.tsx            # Success/error notifications
└── lib/
    ├── groq.ts                     # Groq API client
    ├── jira.ts                     # Jira API client
    └── types.ts                    # TypeScript interfaces
```

## Deployment

### Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Manual Deployment

Build the application:
```bash
npm run build
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
