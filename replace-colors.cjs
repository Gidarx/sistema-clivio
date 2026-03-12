const fs = require('fs');
const path = require('path');

const colorMap = {
  // Dark Charcoal / Black -> #1B1F1D
  '#23211d': '#1B1F1D',
  '#1f1f1d': '#1B1F1D',
  '#2c2c2c': '#1B1F1D',
  '#262421': '#1B1F1D',
  '#2c2923': '#1B1F1D',
  '#1a1a1a': '#1B1F1D',
  '#2a2a2a': '#1B1F1D',
  '#1a1815': '#1B1F1D',
  '#25231f': '#1B1F1D',
  '#3d3832': '#1B1F1D',

  // Dark Olive Green -> #2C3329
  '#6f695f': '#2C3329',
  '#5f594f': '#2C3329',
  '#8d867b': '#2C3329',
  '#8e877c': '#2C3329',
  '#8a8a8a': '#2C3329',
  '#5b4210': '#2C3329',
  '#736d63': '#2C3329',
  '#6f5314': '#2C3329',
  '#8d6a22': '#2C3329',
  '#5a5a5a': '#2C3329',
  '#8f887e': '#2C3329',
  '#726d64': '#2C3329',
  '#26467f': '#2C3329',
  '#345085': '#2C3329',
  '#6b665d': '#2C3329',
  '#6c665b': '#2C3329',
  '#8c8478': '#2C3329',
  '#615b52': '#2C3329',
  '#716c64': '#2C3329',
  '#795914': '#2C3329',
  '#652720': '#2C3329',
  '#8a8479': '#2C3329',
  '#9a9285': '#2C3329',
  '#9c342a': '#2C3329',
  '#a04b40': '#2C3329',
  '#9a3b30': '#2C3329',
  '#7a5417': '#2C3329',
  '#5d584f': '#2C3329',
  '#7b342c': '#2C3329',
  '#7f786e': '#2C3329',
  '#91897e': '#2C3329',
  '#5b554c': '#2C3329',
  '#7b756b': '#2C3329',
  '#9d352c': '#2C3329',
  '#b8ad9d': '#2C3329',
  '#958d82': '#2C3329',
  '#988f82': '#2C3329',
  '#918a80': '#2C3329',
  '#1f6b35': '#2C3329',
  '#245c35': '#2C3329',
  '#746e63': '#2C3329',

  // Warm Beige / Tan -> #CFC2B0
  '#e5ddd0': '#CFC2B0',
  '#eee5d8': '#CFC2B0',
  '#e5e0d8': '#CFC2B0',
  '#ffd15b': '#CFC2B0',
  '#efd48e': '#CFC2B0',
  '#eac86f': '#CFC2B0',
  '#e7c873': '#CFC2B0',
  '#fabc2f': '#CFC2B0',
  '#e8f7ec': '#CFC2B0',
  '#e6ddcf': '#CFC2B0',
  '#e8dfd3': '#CFC2B0',
  '#f0ceca': '#CFC2B0',
  '#f0c1bc': '#CFC2B0',
  '#f2d48c': '#CFC2B0',
  '#e7c56e': '#CFC2B0',
  '#ebe2d6': '#CFC2B0',
  '#ece3d5': '#CFC2B0',
  '#d1cfc9': '#CFC2B0',
  '#eadfce': '#CFC2B0',
  '#b7e1c0': '#CFC2B0',
  '#efc3bf': '#CFC2B0',
  '#e8dcc4': '#CFC2B0',
  '#e7e2da': '#CFC2B0',

  // Light Beige -> #E6DFD5
  '#fbf8f2': '#E6DFD5',
  '#fcfaf6': '#E6DFD5',
  '#f4efe6': '#E6DFD5',
  '#f7f2e8': '#E6DFD5',
  '#fff3d7': '#E6DFD5',
  '#f8f6f2': '#E6DFD5',
  '#fff1c8': '#E6DFD5',
  '#f4f4f4': '#E6DFD5',
  '#f7fcf8': '#E6DFD5',
  '#fff8f7': '#E6DFD5',
  '#f3ede4': '#E6DFD5',
  '#fff1ef': '#E6DFD5',
  '#fff8e4': '#E6DFD5',
  '#fff4f2': '#E6DFD5',
  '#d7deef': '#E6DFD5',
  '#f5f7fc': '#E6DFD5',
  '#eaeaea': '#E6DFD5',
  '#fdfaf4': '#E6DFD5',
  '#f1faf3': '#E6DFD5',
  '#fff0ed': '#E6DFD5',
  '#fff5f3': '#E6DFD5',
  '#fff3cf': '#E6DFD5',
  '#f6f2ec': '#E6DFD5',
  '#fff0ee': '#E6DFD5',
  '#edf3ff': '#E6DFD5',
  '#bfd2ff': '#E6DFD5',
  '#f0f0f0': '#E6DFD5',
  '#f4f2ee': '#E6DFD5',
  '#c7e4cf': '#E6DFD5',
  '#eef9f1': '#E6DFD5',
  '#fdf6e3': '#E6DFD5',
  '#fcecd4': '#E6DFD5',
  '#f7f3ea': '#E6DFD5',
  '#f1fbf3': '#E6DFD5',
  '#cfead6': '#E6DFD5',
  '#fceec7': '#E6DFD5'
};

function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  
  for (const file of files) {
    const fullPath = path.join(directory, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (/\.(ts|tsx|js|jsx|css|html)$/.test(file)) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      
      // Look for hex codes
      content = content.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (match) => {
        const lowerMatch = match.toLowerCase();
        // Handle 3 char hex
        const expandedMatch = lowerMatch.length === 4 
          ? '#' + lowerMatch[1] + lowerMatch[1] + lowerMatch[2] + lowerMatch[2] + lowerMatch[3] + lowerMatch[3] 
          : lowerMatch;

        if (colorMap[expandedMatch]) {
          changed = true;
          return colorMap[expandedMatch];
        } else {
          // In case there are colors not explicitly in map, find closest or just leave them.
          // For safety, let's leave them if not in map!
        }
        return match;
      });
      
      if (changed) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory('./src');
processDirectory('./public');

// Also process index.html at root
const idxPath = './index.html';
if (fs.existsSync(idxPath)) {
  let content = fs.readFileSync(idxPath, 'utf8');
  let changed = false;
  content = content.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (match) => {
    const lowerMatch = match.toLowerCase();
    const expandedMatch = lowerMatch.length === 4 
      ? '#' + lowerMatch[1] + lowerMatch[1] + lowerMatch[2] + lowerMatch[2] + lowerMatch[3] + lowerMatch[3] 
      : lowerMatch;
    if (colorMap[expandedMatch]) {
      changed = true;
      return colorMap[expandedMatch];
    }
    return match;
  });
  if (changed) {
    fs.writeFileSync(idxPath, content);
    console.log(`Updated ${idxPath}`);
  }
}

console.log('Palette update complete.');
