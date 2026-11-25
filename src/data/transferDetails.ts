export const transferDetails: [string, string][] = [
    ['Banco', 'Banco Estado'],
    ['Tipo de cuenta', 'Cuenta RUt'],
    ['N° de cuenta', ''],
    ['RUT', ''],
    ['Nombre', ''],
    ['Correo', ''],
]

export const hasTransferDetails = transferDetails.some(([, value]) => value.trim())
