# FileNinja

## Project Overview
FileNinja is a privacy-first, high-performance document processing tool designed for secure and efficient file conversion. Unlike traditional cloud-based converters, FileNinja processes files client-side using advanced browser-based engines. This ensures that sensitive data remains on the user's device. The application also includes optional AI integration for advanced data structuring and summarization.

## Key Features

* Zero-Latency Conversion: Converts PDFs to text, JSON, or images instantly within the browser without server uploads.
* AI-Powered Intelligence: Integrates with the OpenAI API to structure unstructured PDF data into nested JSON formats or generate executive summaries.
* Privacy-Centric Architecture: Built on a local instance of pdfjs-dist, ensuring core file processing occurs entirely client-side.
* Cross-Platform Compatibility: Fully responsive interface designed for desktop and mobile devices.

## Technical Stack

* Framework: React and Vite
* Styling: Tailwind CSS
* Animation: Framer Motion
* PDF Engine: PDF.js (Local Worker Implementation)
* AI Integration: OpenAI API (GPT-4o-mini)

## Installation and Setup

Follow these steps to set up the project locally.

1. Clone the repository and install dependencies:
   npm install

2. Configure Environment Variables:
   To enable AI features, you must create a configuration file for your API key.
   Create a file named .env in the root directory and add the following line:
   VITE_OPENAI_API_KEY=sk-proj-YOUR-API-KEY-HERE

3. Start the Development Server:
   npm run dev

## Network Usage (Mobile Testing)

To access the application from a mobile device on the same Wi-Fi network, use the host command:

npm run dev -- --host

The terminal will display a local IP address (e.g., http://192.168.1.x:5173) which can be accessed from your mobile browser.

## Credits

Created and Engineered by Aayush Shrestha.