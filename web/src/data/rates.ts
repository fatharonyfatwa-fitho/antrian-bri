// Data tampilan TV. Ubah sesuai ketentuan terbaru dari kantor pusat.
export const BRITAMA = {
  title: 'BRITAMA',
  rows: [
    ['< Rp. 1.000.000,-', '0%'],
    ['Rp. 1.000.000,- < Rp. 50.000.000,-', '0,70%'],
    ['Rp. 50.000.000,- < Rp. 500.000.000,-', '0,85%'],
    ['Rp. 500.000.000,- < Rp. 1.000.000.000,-', '1,10%'],
    ['> Rp. 1.000.000.000,-', '1,90%'],
  ],
};

export const DEPOSITO = {
  title: 'DEPOSITO RUPIAH',
  tenors: ['1 BULAN', '3 BULAN', '6 BULAN', '12 BULAN', '24 BULAN'],
  rows: [
    ['< Rp 100 juta', '3,00%', '3,00%', '2,75%', '2,50%', '2,50%'],
    ['Rp 100 juta s/d Rp 2 miliar', '3,00%', '3,00%', '2,75%', '2,50%', '2,50%'],
    ['> Rp 2 miliar', '3,00%', '3,00%', '2,75%', '2,50%', '2,50%'],
  ],
};

// Kurs berjalan di bagian bawah (contoh, ganti dengan data resmi / sambungkan ke API nanti)
export const KURS = [
  { cur: '1 USD', name: 'Dolar AS', sell: 'Rp 16.500', buy: 'Rp 16.300' },
  { cur: '1 AUD', name: 'Dolar AU', sell: 'Rp 12.534', buy: 'Rp 12.407' },
  { cur: '1 GBP', name: 'Poundsterling', sell: 'Rp 23.632', buy: 'Rp 23.391' },
  { cur: '1 CNY', name: 'Yuan', sell: 'Rp 2.642', buy: 'Rp 2.616' },
];
