import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

const PREFIX = 'urbandrive:'
// Los datos guardados caducan a los 7 días
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

type Stored<T> = {
    value: T
    savedAt: number
}

function getStorage(kind: 'local' | 'session'): Storage | null {
    try {
        return kind === 'local' ? window.localStorage : window.sessionStorage
    } catch {
        // Modo privado o almacenamiento bloqueado
        return null
    }
}

function readValue<T>(storage: Storage | null, key: string, initialValue: T, validate?: (value: unknown) => value is T): T {
    if (!storage) return initialValue
    try {
        const raw = storage.getItem(PREFIX + key)
        if (!raw) return initialValue

        const stored = JSON.parse(raw) as Stored<unknown>
        if (Date.now() - stored.savedAt > MAX_AGE_MS) {
            storage.removeItem(PREFIX + key)
            return initialValue
        }
        if (validate && !validate(stored.value)) return initialValue

        return stored.value as T
    } catch {
        return initialValue
    }
}

/**
 * Igual que useState, pero guarda el valor en el navegador para que
 * sobreviva a una recarga de la página.
 */
export function usePersistentState<T>(
    key: string,
    initialValue: T,
    options: {
        storage?: 'local' | 'session'
        validate?: (value: unknown) => value is T
    } = {}
): [T, Dispatch<SetStateAction<T>>] {
    const storage = getStorage(options.storage ?? 'local')
    const [value, setValue] = useState<T>(() =>
        readValue(storage, key, initialValue, options.validate)
    )

    useEffect(() => {
        if (!storage) return
        try {
            const stored: Stored<T> = { value, savedAt: Date.now() }
            storage.setItem(PREFIX + key, JSON.stringify(stored))
        } catch {
            // Sin espacio o almacenamiento bloqueado: se ignora
        }
    }, [storage, key, value])

    return [value, setValue]
}

/** Borra los datos guardados con las claves indicadas. */
export function clearPersistentState(...keys: string[]) {
    for (const kind of ['local', 'session'] as const) {
        const storage = getStorage(kind)
        keys.forEach((key) => storage?.removeItem(PREFIX + key))
    }
}
