const owner = 'clien-source';
const repo = 'material';

async function getRandomFileFromGithub(path) {
    try {
        // Tambahkan header User-Agent (wajib untuk GitHub API)
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/video/${path}`);

        if (!response.ok) throw new Error(`GitHub API Error: ${response.status}`);
        
        const data = await response.json();
        const filesOnly = data.filter(item => item.type === 'file' && item.name.endsWith('.mp4'));
        
        if (filesOnly.length === 0) return null;
        
        const randomIndex = Math.floor(Math.random() * filesOnly.length);
        return filesOnly[randomIndex].download_url;
    } catch (error) {
        console.error('GitHub API Error:', error);
        return null;
    }
}

export default async function get_vidio(text) {
    const command = text.toLowerCase().trim();
    const folderMap = {
        '.videstetik': 'estetik',
        '.vidjmk': 'jomok',
        '.vidwowo': 'wowo',
        '.vidrandom': 'random',
        '.vidmeme': 'meme',
        '.vidjj': 'jedagjedug',
    };

    const folderName = folderMap[command];
    return folderName ? await getRandomFileFromGithub(folderName) : null;
}