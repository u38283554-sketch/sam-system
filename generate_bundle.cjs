const fs = require('fs');
const path = require('path');

const filesToInclude = [
  'package.json',
  'vite.config.ts',
  'tsconfig.json',
  'index.html',
  '.env.example',
  'metadata.json',
  'server.ts',
  'src/main.tsx',
  'src/App.tsx',
  'src/index.css',
  'src/types.ts',
  'src/vite-env.d.ts',
  'src/constants/themeData.ts',
  'src/utils/urlOpener.ts',
  'src/services/audioRecorder.ts',
  'src/services/audioStreamer.ts',
  'src/services/audioUtils.ts',
  'src/services/liveSession.ts',
  'src/components/DilshadVisualizer.tsx',
  'src/components/UnifiedChatConsole.tsx',
  'src/components/MainControlDock.tsx',
  'src/components/SettingsDrawer.tsx',
  'src/components/ActionHistoryDrawer.tsx',
  'src/components/CyberBackground.tsx',
  'src/components/MicPermissionModal.tsx',
  'src/components/StatusBadge.tsx',
  'src/components/WindowsTaskbar.tsx'
];

let output = `# 📦 DILSHAD AI ASSISTANT — 100% COMPLETE ZERO-MISTAKE SOURCE CODE REPOSITORY\n\n`;
output += `Yeh file **Dilshad AI Assistant** ka complete, verbatim, production-ready source code contain karti hai. Is file ko kisi bhi AI model ya coding agent ko direct do, woh pura application bina kisi missing file ya missing function ke recreate kar dega.\n\n`;
output += `================================================================================\n\n`;

filesToInclude.forEach(file => {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    output += `\n/* ============================================================================\n`;
    output += `   FILE: ${file}\n`;
    output += `   ============================================================================ */\n\n`;
    output += `\`\`\`${file.endsWith('.json') ? 'json' : file.endsWith('.html') ? 'html' : file.endsWith('.css') ? 'css' : 'typescript'}\n`;
    output += `${content}\n`;
    output += `\`\`\`\n\n`;
  }
});

fs.writeFileSync('DILSHAD_AI_FULL_SOURCE_CODE.txt', output);
console.log('Successfully generated DILSHAD_AI_FULL_SOURCE_CODE.txt');
