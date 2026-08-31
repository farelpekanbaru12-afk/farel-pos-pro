let produk = [];
let total = 0;
let chart = null;

const databaseProduk = {
    "indomie": {
        harga: 4000,
        foto: "🍜"
    },
    "aqua": {
        harga: 3000,
        foto: "💧"
    },
    "teh botol": {
        harga: 5000,
        foto: "🧋"
    },
    "oreo": {
        harga: 10000,
        foto: "🍪"
    },
    "chitato": {
        harga: 12000,
        foto: "🥔"
    },
    "ultra milk": {
        harga: 7000,
        foto: "🥛"
    },
    "good day": {
        harga: 2500,
        foto: "☕"
    },
    "kapal api": {
        harga: 2500,
        foto: "☕"
    }
};

const dataTersimpan = localStorage.getItem("produk");

if (dataTersimpan) {
    produk = JSON.parse(dataTersimpan);
}

tampilkanProduk();

function tambahProduk() {

    const nama = document.getElementById("nama").value.trim().toLowerCase();
    const jumlah = Number(document.getElementById("jumlah").value);
    const stok = Number(document.getElementById("stok").value);

    if (!nama || jumlah <= 0) {
        alert("Lengkapi data!");
        return;
    }

    let harga = Number(document.getElementById("harga").value);
    let foto = "📦";

    if (databaseProduk[nama]) {
        harga = databaseProduk[nama].harga;
        foto = databaseProduk[nama].foto;
    }

    produk.push({
        nama,
        harga,
        jumlah,
        stok,
        foto
    });

    simpanData();
    tampilkanProduk();

    document.getElementById("nama").value = "";
    document.getElementById("harga").value = "";
    document.getElementById("jumlah").value = "";
    document.getElementById("stok").value = "";
}

function tampilkanProduk() {

    const tabel = document.getElementById("tabelProduk");

    if (!tabel) return;

    tabel.innerHTML = "";

    total = 0;
    let totalItem = 0;
    let stokKritis = 0;

    produk.forEach((item, index) => {

        const subtotal = item.harga * item.jumlah;

        total += subtotal;
        totalItem += item.jumlah;

        tabel.innerHTML += `
        <tr>
            <td style="font-size:30px">${item.foto}</td>
            <td>${item.nama}</td>
            <td>Rp ${item.harga.toLocaleString("id-ID")}</td>
            <td>${item.jumlah}</td>
            <td>${item.stok}</td>
            <td>${cekStatusStok(item.stok)}</td>
            <td>Rp ${subtotal.toLocaleString("id-ID")}</td>
            <td>
                <button onclick="hapusProduk(${index})">
                    Hapus
                </button>
            </td>
        </tr>
        `;
    });

    document.getElementById("total").textContent =
        total.toLocaleString("id-ID");

    const totalProdukCard =
        document.getElementById("totalProdukCard");

    const totalItemCard =
        document.getElementById("totalItemCard");

    const pendapatanCard =
        document.getElementById("pendapatanCard");

    if (totalProdukCard)
        totalProdukCard.textContent = produk.length;

    if (totalItemCard)
        totalItemCard.textContent = totalItem;

    if (pendapatanCard)
        pendapatanCard.textContent =
            "Rp " + total.toLocaleString("id-ID");

    updateChart();
}

function hapusProduk(index) {

    produk.splice(index, 1);

    simpanData();
    tampilkanProduk();
}

function resetData() {

    if (confirm("Hapus semua data?")) {

        produk = [];

        simpanData();
        tampilkanProduk();
    }
}

function cariProduk() {

    const keyword =
        document.getElementById("cari")
        .value
        .toLowerCase();

    const rows =
        document.querySelectorAll("#tabelProduk tr");

    rows.forEach(row => {

        const nama =
            row.children[1]
            .textContent
            .toLowerCase();

        row.style.display =
            nama.includes(keyword)
            ? ""
            : "none";
    });
}

function simpanData() {

    localStorage.setItem(
        "produk",
        JSON.stringify(produk)
    );
}

function cetakStruk() {
    window.print();
}

function updateChart() {

    const canvas =
        document.getElementById("salesChart");

    if (!canvas) return;

    const labels =
        produk.map(item => item.nama);

    const data =
        produk.map(item => item.jumlah);

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Jumlah Terjual",
                data
            }]
        }
    });
}

let riwayat =
JSON.parse(
localStorage.getItem("riwayat")
) || [];

tampilkanRiwayat();

function selesaikanTransaksi(){

    if(produk.length === 0){
        alert("Belum ada produk!");
        return;
    }

    riwayat.push({
        tanggal: new Date().toLocaleString(),
        total: total
    });

    localStorage.setItem(
        "riwayat",
        JSON.stringify(riwayat)
    );

    produk.forEach(item => {

        item.stok -= item.jumlah;

        if(item.stok < 0){
            item.stok = 0;
        }

    });

    simpanData();

    tampilkanProduk();
    tampilkanRiwayat();

    alert("Transaksi berhasil disimpan!");
}
function tampilkanRiwayat(){

    const tabel =
    document.getElementById(
        "riwayatTransaksi"
    );

    if(!tabel) return;

    tabel.innerHTML = "";

    riwayat.forEach((item,index)=>{

        tabel.innerHTML += `
        <tr>
            <td>${index+1}</td>
            <td>${item.tanggal}</td>
            <td>
                Rp ${item.total.toLocaleString("id-ID")}
            </td>
        </tr>
        `;
    });
}

function logout(){

    if(confirm("Yakin ingin logout?")){

        window.location.href = "login.html";
    }
}

function downloadPDF(){

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("FAREL POS PRO", 20, 20);

    doc.setFontSize(12);
    doc.text(
        "Tanggal: " +
        new Date().toLocaleString(),
        20,
        30
    );

    let y = 50;

    produk.forEach(item => {

        doc.text(
            `${item.nama} | ${item.jumlah} x Rp${item.harga}`,
            20,
            y
        );

        y += 10;
    });

    doc.text(
        "Total: Rp " +
        total.toLocaleString("id-ID"),
        20,
        y + 10
    );

    doc.save("Laporan-Penjualan.pdf");
}

function cekStatusStok(stok){

    if(stok <= 5){
        return "🔴 Hampir Habis";
    }

    if(stok <= 20){
        return "🟡 Menipis";
    }

    return "🟢 Aman";
}

function hitungKembalian(){

    const bayar =
    Number(
        document.getElementById("bayar").value
    );

    const kembali =
    bayar - total;

    if(kembali < 0){

        alert(
            "Uang pembeli kurang!"
        );

        return;
    }

    document.getElementById(
        "kembalian"
    ).textContent =
    kembali.toLocaleString("id-ID");
}
function exportExcel(){

    let dataExcel = [];

    produk.forEach(item => {

        dataExcel.push({
            Produk: item.nama,
            Harga: item.harga,
            Jumlah: item.jumlah,
            Stok: item.stok
        });

    });

    const ws =
    XLSX.utils.json_to_sheet(dataExcel);

    const wb =
    XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        wb,
        ws,
        "Penjualan"
    );

    XLSX.writeFile(
        wb,
        "Laporan-Penjualan.xlsx"
    );
}
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js");
}