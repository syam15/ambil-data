document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('downloadBtn');
    
    // Menjalankan fungsi tarikData saat tombol diklik
    btn.addEventListener('click', tarikData);
});

async function tarikData() {
    const url = document.getElementById('urlInput').value.trim();
    const name = document.getElementById('nameInput').value.trim();
    const btn = document.getElementById('downloadBtn');
    const status = document.getElementById('statusText');

    if (!url || !name) {
        status.innerText = "Harap isi link dan nama terlebih dahulu!";
        status.className = "text-center text-sm mt-2 font-medium text-red-500";
        return;
    }

    // Ubah status tombol
    btn.disabled = true;
    btn.innerText = "Sedang Menarik Data...";
    btn.classList.add("bg-gray-400");
    btn.classList.remove("bg-blue-600", "hover:bg-blue-700");
    status.innerText = "";

    try {
        const docIdMatch = url.match(/\/d\/(.*?)\//);
        const gidMatch = url.match(/gid=([0-9]+)/);

        if (!docIdMatch) {
            throw new Error("Format Link Google Sheets tidak valid.");
        }

        const docId = docIdMatch[1];
        const gid = gidMatch ? gidMatch[1] : '0';

        const gvizUrl = `https://docs.google.com/spreadsheets/d/${docId}/gviz/tq?tqx=out:csv&gid=${gid}`;

        const response = await fetch(gvizUrl);
        if (!response.ok) throw new Error("Gagal mengambil data. Pastikan Sheet 'Anyone with the link'.");
        
        const csvText = await response.text();

        Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            complete: function(results) {
                const data = results.data;
                const filteredData = data.filter(row => {
                    return Object.values(row).some(val => 
                        String(val).toLowerCase().includes(name.toLowerCase())
                    );
                });

                if (filteredData.length === 0) {
                    status.innerText = "Data atas nama tersebut tidak ditemukan.";
                    status.className = "text-center text-sm mt-2 font-medium text-red-500";
                } else {
                    const csvOutput = Papa.unparse(filteredData);
                    const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
                    const link = document.createElement("a");
                    link.href = URL.createObjectURL(blob);
                    link.setAttribute("download", `Data_${name.replace(/\s+/g, '_')}.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);

                    status.innerText = `Berhasil mengunduh ${filteredData.length} baris data!`;
                    status.className = "text-center text-sm mt-2 font-medium text-green-600";
                }
                resetTombol(btn);
            },
            error: function() {
                status.innerText = "Gagal memproses data CSV.";
                status.className = "text-center text-sm mt-2 font-medium text-red-500";
                resetTombol(btn);
            }
        });

    } catch (error) {
        status.innerText = error.message;
        status.className = "text-center text-sm mt-2 font-medium text-red-500";
        resetTombol(btn);
    }
}

function resetTombol(btn) {
    btn.disabled = false;
    btn.innerText = "Cari & Download CSV";
    btn.classList.remove("bg-gray-400");
    btn.classList.add("bg-blue-600", "hover:bg-blue-700");
}
