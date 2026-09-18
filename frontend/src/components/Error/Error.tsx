import React, { useState } from "react"
import { createPortal } from 'react-dom'
import { filter } from 'rxjs/operators'
import { useSubscribe } from '../../hooks'
import { error$ } from '../../observables/error'
import { FailureType, ConnectionID, LocalFileSystemID } from '../../shared/types'
import { Button } from '../../ui/components'
import styles from './Error.less'


export default function Error() {
    const [errors, setErrors] = useState<{ 
        id?: ConnectionID, 
        origin?: string, 
        message: string, 
        html?: boolean 
        type: FailureType
    }[]>([])
    const [current, setCurrent] = useState(0)
    const [icon, setIcon] = useState('warning')

    useSubscribe(() =>
        error$.pipe(filter(() => !document.hidden)).subscribe(error => {
            process.env.NODE_ENV == 'development' && console.error(error)
            if (error.type == FailureType.RemoteError) {
                setErrors(errors => [...errors, { id: error.id, message: error.message, type: error.type }])
            } else if (error.type == FailureType.APIError) {
                setErrors(errors => [...errors, { origin: error.method,  message: error.message, type: error.type }])
            } else if (error.type == FailureType.Warning || error.type == FailureType.Info) {
                setErrors(errors => [...errors, { message: error.message, html: true, type: error.type }])
                if (error.type == FailureType.Info) {
                   setIcon('info')
                }
            }
        })
    )

    return <>
        {errors.length > 0 && createPortal(
            <div className={styles.root}>
                <button className="close" onClick={() => setErrors([])}>✕</button>
                <i className="icon" data-type={errors[current].type}>{icon}</i>
                <div>
                    {errors[current].id && errors[current].id != LocalFileSystemID &&
                        <em>{ errors[current].id }</em>
                    }
                    {errors[current].html === true ?
                        <div className="message" dangerouslySetInnerHTML={{__html: errors[current].message}}></div> :
                        errors[current].message
                    }
                    {errors[current].origin && 
                        <p>
                            Origin: { errors[current].origin }
                        </p>
                    }
                </div>
                {errors.length > 1 &&
                    <footer>
                        <Button onClick={() => setCurrent(Math.max(current-1, 0))} disabled={current<=0}>Previous</Button>
                        {current+1}/{errors.length}
                        <Button onClick={() => setCurrent(Math.min(current+1, errors.length-1))} disabled={current>=errors.length-1}>Next</Button>
                    </footer>
                }
            </div>,
            document.body
        )}
    </>
}
