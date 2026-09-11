import { WatchEventType } from 'node:fs';
import { join } from 'node:path/posix'
import { Path } from './types'
import { list, watch, stat } from './Local'
import { LocalFiles } from './FileSystem'
import ReferenceCountMap from './utils/ReferenceCountMap'


export default class {
    constructor(
        private listener: (dir: Path, files: LocalFiles, event?: WatchEventType, target?: string) => void,
        private onMissing: (path: string) => void
    ) {}

    watch(dir: Path): LocalFiles {
        try {
            try {
                this.watched.inc(dir) || this.watched.set(dir, watch(dir, (event, target) => {
                    if (target == '.git') {
                        return
                    }
                    if (event == 'rename') {
                        const child = join(dir, target ?? '')
                        if (this.watched.has(child) && !stat(child)) {
                            this.watched.del(child)
                            this.onMissing(child)
                        }
                    }
                    try {
                        this.listener(dir, list(dir), event, target ?? '')
                    } catch (e) {
                        this.watched.del(dir)
                        this.onMissing(dir)
                    }
                }, () => this.watched.del(dir)))
            } catch (e) {   // an existing dir may be not watchable, e.g. network drive in Windows
                this.watched.del(dir)
            }
    
            const files = list(dir)
            this.listener(dir, files)
            return files

        } catch (e) {
            this.watched.del(dir)
            this.onMissing(dir)
        }
        return []
    }

    unwatch(dir: Path) {
        this.watched.dec(dir)?.()
    }

    private watched = new ReferenceCountMap<string, ReturnType<typeof watch>>
}