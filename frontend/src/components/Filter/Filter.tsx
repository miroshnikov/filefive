import React, { useState, useEffect, useRef } from "react"
import { Tooltips } from '../../ui/components'
import { FilterSettings } from '../../shared/types'
import { filterRegExp } from '../../shared/utils/filter'
import styles from './Filter.less'


interface FilterProps {
    show: boolean
    initial: FilterSettings | undefined
    onChange: (settings: FilterSettings | undefined) => void
    onClose: () => void
}

export default function Filter({ show, initial, onChange, onClose }: FilterProps) {
    const [value, setValue] = useState<FilterSettings>()
    const input = useRef<HTMLInputElement>(null)
    const [placeholder, setPlaceholder] = useState('')
    const [error, setError] = useState(false)

    useEffect(() => {
        setValue({
            text: initial?.text ?? '',
            matchCase: initial?.matchCase ?? false,
            wholeWord: initial?.wholeWord ?? false,
            useRe: initial?.useRe ?? false,
            folders: initial?.folders ?? false,
            invert: initial?.invert ?? false,
            hidden: initial?.hidden ?? false,
            temporary: initial?.temporary ?? false,
            uncommited: initial?.uncommited ?? false,
            ignored: initial?.ignored ?? false
        })
    }, [initial])

    useEffect(() => {
        if (show) {
            input.current?.focus()
            input.current?.select()
        }
    }, [show])

    useEffect(() => {
        setPlaceholder(
            value?.useRe ?
                'Filter with JavaScript RegExp, e.g. \\.(png|jpe?g|gif)$ or image\\d{1,2}\\..*' :
                'Filter with wildcards * and ?, e.g. *.png or image-?.*'
        )
    }, [value])

    const update = (settings: Partial<FilterSettings>) => {
        const newValue = {...value, ...settings} as FilterSettings
        setValue(newValue)
        input.current?.focus()

        if (newValue.text.length) {
            const re = filterRegExp(newValue)
            setError(!re)
        } else {
            setError(false)
        }

        onChange(newValue)
    }

    return show && value 
        ?   <div className={styles.root}>
                <div data-error={error}>    
                    <i className='icon'>filter_alt</i>
                    <Tooltips>
                        <div className={styles.filter}>
                            <div className={styles.name}>
                                <input 
                                    ref={input} 
                                    value={value.text}
                                    placeholder={placeholder}
                                    onChange={e => update({text: e.target.value})} 
                                    onKeyDown={({key}) => key =='Escape' && onClose()}
                                    autoComplete="off"
                                />
                                <button data-on={value.matchCase} data-tooltip="Match Case" onClick={() => update({matchCase: !value.matchCase})}>
                                    <i className="icon">match_case</i>
                                </button>
                                <button data-on={value.wholeWord} data-tooltip="Match Whole Word" onClick={() => update({wholeWord: !value.wholeWord})}>
                                    <i className="icon">match_word</i>
                                </button>
                                <button data-on={value.useRe} data-tooltip="Use JavaScript Regular Expression" onClick={() => update({useRe: !value.useRe})}>
                                    <i className="icon">regular_expression</i>
                                </button>
                                <button data-on={value.folders} data-tooltip="Include Folders" onClick={() => update({folders: !value.folders})}>
                                    <i className="icon">folder</i>
                                </button>
                                <button data-on={value.invert} data-tooltip="Invert (Exclude Matched)" onClick={() => update({invert: !value.invert})}>
                                    <i className="icon">block</i>
                                </button>
                            </div>
                            <div className={styles.other}>
                                <i className="icon">visibility_off</i>
                                <button 
                                    data-tooltip="Exclude filenames beginning with ."
                                    data-on={value.hidden}
                                    onClick={() => update({hidden: !value.hidden})}
                                >
                                    .hidden
                                </button>
                                <button
                                    data-tooltip="Exclude temporary, backup, lock, and swap files"
                                    data-on={value.temporary}
                                    onClick={() => update({temporary: !value.temporary})}                                    
                                >
                                    Temporary
                                </button>
                                <div className={styles.git}>
                                    <i className="icon">graph_1</i>
                                    <button 
                                        className="changed" 
                                        data-on={value.uncommited} 
                                        data-tooltip="Only Git Uncommitted"
                                        onClick={() => update({uncommited: !value.uncommited})}
                                    >
                                        Uncommitted
                                    </button>
                                    <button 
                                        className="ignored" 
                                        data-on={value.ignored} 
                                        data-tooltip="Exclude Files in .gitignore"
                                        onClick={() => update({ignored: !value.ignored})}
                                    >
                                        <i className="icon">visibility_off</i> Ignored
                                    </button>
                                </div>
                            </div>
                        </div>                       
                    </Tooltips>
                </div>
                <button onClick={e => onClose()}>✕</button>
            </div>
        : <></>
}