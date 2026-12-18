import { join } from 'node:path/posix'
import { AppConfig, AppSettings } from '../types'
import { read, pwd, isWin } from '../Local'
import { ATTRIBUTES as LOCAL_ATTRIBUTES } from '../fs/Local'
import { explorerSettings } from './connect'
import defaultKeybindings from '../keybindings.json'
import defaultKeybindingsWin from '../keybindings.win.json'
import languages from '../icon-themes/languages.json'


function loadFileIcons(theme: string) {
    return import(`../icon-themes/${theme}.json`,{ with: { type: "json" }})
}

export default async function (path: string): Promise<AppSettings> {
    let config: AppConfig|null = null
    try {
        config = JSON.parse( await read(path) )
    } catch (e) {}

    const home = pwd()

    const settings: AppSettings = {
        isWin: isWin(),
        home,
        settings: join(home, '.f5', 'settings.json'),
        connections: join(home, '.f5', 'connections'),
        keybindings: config?.keybindings ?? (isWin() ? defaultKeybindingsWin : defaultKeybindings),
        mode: config?.mode ?? 'dark',
        theme: config?.theme ?? 'black',
        fileTheme: typeof config?.fileTheme === 'string' ? config.fileTheme : 'material',
        timeFmt: config?.timeFmt ?? 'yyyy-MM-dd HH:mm',
        sizeFmt: config?.sizeFmt ?? '0.0 b',
        local: explorerSettings(LOCAL_ATTRIBUTES, config?.local), 
        remote: explorerSettings(LOCAL_ATTRIBUTES, config?.remote),
        path: config?.path ?? { local: home, remote: home },
        sync: config?.sync ?? null
    }
    if (settings.fileTheme) {
        settings.fileIcons = { languages, ...(await loadFileIcons(settings.fileTheme)).default }
    }
    return settings
}