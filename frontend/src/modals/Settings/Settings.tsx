import React, { useState, useContext } from "react"
import { Modal, ModalButtonID, Select, Tabs } from '../../ui/components'
import classNames from "classnames"
import { useSubscribe } from '../../hooks'
import { command$ } from '../../observables/command'
import { CommandID } from '../../commands'
import { AppSettingsContext } from '../../context/config'
import { AppSettings, AppConfig } from '../../shared/types'
import Shortcuts from "../../plugins/shortcuts/Shortcuts/Shortcuts"
import info from '../../../../package.json'
import styles from './Settings.less'

export const themes = ['black', 'blue', 'green', 'pink']

const fileIconThemes = [
    { value: '', label: 'None' },
    { value: 'seti', label: 'Seti (Visual Studio Code)' },
    { value: 'material', label: 'Material Icon Theme' },
    { value: 'vsicons', label: 'VSCode Icons' },
    { value: 'ayu', label: 'Ayu' },
    { value: 'vscodegreat', label: 'VSCode Great Icons' },
    { value: 'fileicons', label: 'File Icons' },
    { value: 'nomo', label: 'Nomo Dark' }
]

const buttons = [
    {
        id: ModalButtonID.Cancel,
        label: 'Cancel'
    },
    {
        id: ModalButtonID.Ok,
        label: 'Save'
    } 
]

export default function Settings() {
    const appSettings = useContext(AppSettingsContext)

    const [shown, show] = useState(false)
    const [mode, setMode] = useState<AppSettings['mode']>(appSettings!.mode)
    const [theme, setTheme] = useState(appSettings!.theme)
    const [fileTheme, setFileTheme] = useState(appSettings!.fileTheme ?? '')
    const [timeFmt, setTimeFmt] = useState(appSettings!.timeFmt)
    const [sizeFmt, setSizeFmt] = useState(appSettings!.sizeFmt)
    const [keybindings, setKeybindings] = useState<AppConfig['keybindings']>([])

    useSubscribe(() => 
        command$.subscribe(cmd => {
            switch (cmd.id) {
                case CommandID.Settings: {
                    show(true)
                    break
                }
            }
        })
    )

    const onClose = (id: string) => {
        show(false)
        if (id == ModalButtonID.Ok) {          
            window.f5.saveSettings({ mode, theme, fileTheme, timeFmt, sizeFmt, keybindings })
        }
    }
    
    return shown && <Modal buttons={buttons} onClose={onClose} options={{x: true}}>
        <div className={styles.root + ' modal-content'}>
            <header>Settings</header>
            <form className={styles.form} onSubmit={e => e.preventDefault()}>
                <Tabs
                    buttons={[
                        <><i className="icon">palette</i> Appearance</>, 
                        <><i className="icon">decimal_increase</i> Column Formats</>,
                        <><i className="icon">keyboard</i> Keyboard Shortcuts</>
                    ]}
                >
                    <div>
                        <label>
                            <em>Mode</em>
                            <div className={styles.mode + ' dry-buttons'}>
                                <button onClick={() => setMode('light')} data-checked={mode=='light'}>
                                    <i className="icon">light_mode</i> Light
                                </button>
                                <button onClick={() => setMode('system')} data-checked={mode=='system'}>
                                    <i className="icon">computer</i> System
                                </button>
                                <button onClick={() => setMode('dark')} data-checked={mode=='dark'}>
                                    <i className="icon">dark_mode</i> Dark
                                </button>
                            </div>
                        </label>

                        <label>
                            <em>Default Color Theme</em>
                            <div className={styles.themes}>
                                {themes.map(t => 
                                    <span key={t}
                                        data-mode="dark"
                                        data-theme={t}
                                        data-active={t==theme} 
                                        onClick={() => setTheme(t)}
                                    ></span>
                                )}
                            </div>
                        </label>

                        <label>
                            <em>File Icon Theme</em>
                            <Select value={fileTheme} options={fileIconThemes} onChange={setFileTheme} />
                        </label>
                    </div>

                    <div>
                        <label>
                            <em>Date/time format</em>
                            <input className={classNames('dry')} 
                                name="date-time-fmt"
                                value={timeFmt}
                                onChange={e => setTimeFmt(e.target.value)}
                                placeholder="e.g. yyyy-MM-dd HH:mm" 
                            />
                            <small>
                                <i className="icon">info</i> 
                                <a href="https://github.com/miroshnikov/filefive/wiki/Date-time-formats" target="_blank">See supported formats</a>
                            </small>
                        </label>

                        <label>
                            <em>Filesize format</em>
                            <input className={classNames('dry')} 
                                name="filesize-fmt"
                                value={sizeFmt}
                                onChange={e => setSizeFmt(e.target.value)}
                                placeholder="e.g. 0.0 b" 
                            />
                            <small>
                                <i className="icon">info</i> 
                                <a href="https://github.com/miroshnikov/filefive/wiki/Filesize-formats" target="_blank">See supported formats</a>
                            </small>
                        </label>
                    </div>

                    <div>
                        <Shortcuts onChange={setKeybindings} />
                    </div>
                </Tabs>
            </form>
            <small>Version: {info.version}</small>
        </div>
    </Modal>
}