# mcp-carvana MCP Connector

Build an MCP (Model Context Protocol) connector for carvana.

## Requirements:
1. TypeScript with @modelcontextprotocol/sdk
2. Useful tools for this service (search, store finder, relevant actions)
3. package.json with @striderlabs/mcp-carvana namespace
4. README.md with installation and usage
5. Build to dist/index.js with esbuild

## Structure:
- src/index.ts - main MCP server
- package.json - npm package config  
- README.md - documentation
- tsconfig.json - TypeScript config

Build it, test it compiles, create the npm tarball with npm pack.
