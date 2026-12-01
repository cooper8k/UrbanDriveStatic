export const transferDetails: [string, string][] = [
    ['Banco', 'Banco Falabella'],
    ['Tipo de cuenta', 'Cuenta Corriente'],
    ['N° de cuenta', '19833445720'],
    ['RUT', '20.461.606-k'],
    ['Nombre', 'Bastian Leiva'],
    ['Correo', 'andreleiva12@gmail.com'],
]

export const hasTransferDetails = transferDetails.some(([, value]) => value.trim())
