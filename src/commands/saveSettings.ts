import { write } from '../Local'
import { AppConfig, AppSettings, DeepPartial } from '../types'
import { getSettings } from './saveConnection'
import { mergeDeepRight } from 'ramda'
import { commands } from '.'


export default async function (path: string, changes: DeepPartial<AppSettings>) {

    const settings = mergeDeepRight(
        await commands.getSettings(path), 
        changes
    ) as AppSettings

    const config: AppConfig = {
        mode: settings.mode,
        theme: settings.theme,
        fileTheme: settings.fileTheme,
        timeFmt: settings.timeFmt,
        sizeFmt: settings.sizeFmt,
        keybindings: settings.keybindings,
        local: getSettings(settings.local),
        remote: getSettings(settings.remote),
        path: settings.path,
        sync: settings.sync
    }
    await write(path, JSON.stringify(config))
}
