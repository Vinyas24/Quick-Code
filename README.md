<div align="center">

# ⚡ Quick Code

### AI-Powered Code Assistant

An intelligent, real-time code assistant built with **React** and powered by **Qwen2.5-Coder-7B-Instruct** — a state-of-the-art code-specialized large language model by Alibaba's Qwen team.

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Visit_App-00e676?style=for-the-badge)](https://quick-code-six.vercel.app/)
[![Model](https://img.shields.io/badge/🤖_Model-Qwen2.5--Coder--7B-blueviolet?style=for-the-badge)](https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct)
[![HuggingFace Space](https://img.shields.io/badge/🤗_Space-v1nyas/Qwen--Coder-yellow?style=for-the-badge)](https://huggingface.co/spaces/v1nyas/Qwen-Coder)

</div>

---

## 🔗 Links

| Resource | URL |
|----------|-----|
| **Live App** | [https://quick-code-six.vercel.app/](https://quick-code-six.vercel.app/) |
| **Qwen2.5-Coder-7B-Instruct (Model)** | [https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct](https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct) |
| **HuggingFace Space (API)** | [https://huggingface.co/spaces/v1nyas/Qwen-Coder](https://huggingface.co/spaces/v1nyas/Qwen-Coder) |
| **Qwen2.5-Coder Blog** | [https://qwenlm.github.io/blog/qwen2.5-coder-family/](https://qwenlm.github.io/blog/qwen2.5-coder-family/) |
| **Qwen GitHub** | [https://github.com/QwenLM/Qwen2.5-Coder](https://github.com/QwenLM/Qwen2.5-Coder) |

---

## 📖 About

**Quick Code** is a sleek, terminal-themed AI code assistant that lets you generate, debug, explain, and optimize code in real time — all from your browser. It connects to the **Qwen2.5-Coder-7B-Instruct** model hosted on HuggingFace Spaces via the Gradio API, providing powerful code intelligence without any API keys or backend server.

Whether you need a sorting algorithm in Python, a REST API in Node.js, a React hook, or a Bash script — just type your request and get instant, high-quality code responses with syntax highlighting and markdown rendering.

---

## ✨ Features

- **🤖 AI-Powered Code Generation** — Write code in 90+ programming languages using the Qwen2.5-Coder model
- **💬 Multi-Conversation Support** — Create, switch between, and manage multiple independent chat sessions
- **🎨 Syntax Highlighting** — Responses are rendered with full syntax-highlighted code blocks via `react-syntax-highlighter`
- **📝 Markdown Rendering** — Rich markdown formatting for explanations, lists, and documentation
- **🖥️ Terminal-Themed UI** — A hacker-style interface with Matrix rain animation, monospace fonts, and neon green accents
- **📱 Fully Responsive** — Works seamlessly on desktop and mobile with a collapsible sidebar
- **⚡ Real-Time Streaming** — Instant responses with a typing indicator while the model processes
- **📂 Resizable Sidebar** — Drag to resize or collapse the sidebar to your liking
- **ℹ️ About Model Page** — Built-in page with details about the Qwen model and its capabilities
- **🚀 Zero Configuration** — No API keys, no backend, no `.env` files — just run and go

---

## 🤖 About the AI Model

This project is powered by [**Qwen2.5-Coder-7B-Instruct**](https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct), a code-specialized large language model developed by **Alibaba's Qwen Team**.

| Specification | Detail |
|--------------|--------|
| **Model Name** | Qwen2.5-Coder-7B-Instruct |
| **Architecture** | Transformer (decoder-only) |
| **Parameters** | 7 Billion |
| **Context Window** | 131,072 tokens (128K) |
| **Specialization** | Code generation, debugging, optimization |
| **Languages** | 90+ programming languages |
| **License** | Apache 2.0 |
| **Developer** | Alibaba Qwen Team |

### Key Capabilities

- **Code Generation** — Generates clean, efficient code from natural language prompts
- **Debugging** — Identifies bugs and suggests fixes with explanations
- **Code Explanation** — Breaks down complex code into understandable explanations
- **Refactoring** — Provides optimization and best-practice suggestions
- **Documentation** — Generates docstrings, comments, and documentation

> The model is hosted on a [HuggingFace Space](https://huggingface.co/spaces/v1nyas/Qwen-Coder) and accessed via the `@gradio/client` library, enabling seamless serverless inference directly from the browser.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| [React 19](https://react.dev/) | UI framework |
| [Vite 7](https://vite.dev/) | Build tool & dev server |
| [@gradio/client](https://www.npmjs.com/package/@gradio/client) | HuggingFace Spaces API integration |
| [react-markdown](https://github.com/remarkjs/react-markdown) | Markdown rendering |
| [react-syntax-highlighter](https://github.com/react-syntax-highlighter/react-syntax-highlighter) | Code syntax highlighting |
| [Lucide React](https://lucide.dev/) | Icon library |
| [Vercel](https://vercel.com/) | Deployment platform |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Vinyas24/Quick-Code.git
   cd Quick-Code
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. **Open the app** — Navigate to `http://localhost:5173` in your browser

### Build for Production

```bash
npm run build
```

The production-ready files will be output to the `dist/` directory.

---

## 💡 How It Works

1. **User sends a prompt** — Type a coding question or request in the chat input
2. **Gradio API call** — The app connects to the [Qwen-Coder HuggingFace Space](https://huggingface.co/spaces/v1nyas/Qwen-Coder) using `@gradio/client`
3. **Model inference** — The Qwen2.5-Coder-7B-Instruct model processes the prompt
4. **Response rendering** — The response is parsed and rendered with markdown formatting and syntax-highlighted code blocks

```
User Input → @gradio/client → HuggingFace Space → Qwen2.5-Coder-7B → Rendered Response
```

> **Note:** The HuggingFace Space may enter a sleep state after inactivity. If this happens, the app will display a message and the space will automatically wake up within a few seconds.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**Built with ❤️ using React & Qwen2.5-Coder**

[Live Demo](https://quick-code-six.vercel.app/) · [Qwen2.5-Coder Model](https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct) · [HuggingFace Space](https://huggingface.co/spaces/v1nyas/Qwen-Coder)

</div>
