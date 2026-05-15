import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Siswa {
  id: string;
  nama: string;
  nisn: string;
  kelas: string;
  jurusan: string;
}

interface JurusanItem {
  id: number;
  nama: string;
  kode: string;
}

interface KelasItem {
  id: number;
  nama: string;
  tingkat: string;
  jurusanNama: string;
  nomor: number;
}

export function useNilaiLogic() {
  const router = useRouter();
  
  const [session, setSession] = useState<any>(null);
  const [status, setStatus] = useState("loading");
  
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [filteredSiswaList, setFilteredSiswaList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [selectedKelas, setSelectedKelas] = useState("");
  const [selectedJurusan, setSelectedJurusan] = useState("");
  const [selectedMapel, setSelectedMapel] = useState("");
  const [searchNama, setSearchNama] = useState("");
  
  const [jurusanList, setJurusanList] = useState<JurusanItem[]>([]);
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [filteredKelasList, setFilteredKelasList] = useState<KelasItem[]>([]);
  
  const [nilaiData, setNilaiData] = useState<{
    [key: string]: { nilai: string };
  }>({});
  const [saving, setSaving] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Load jurusan and kelas list
  useEffect(() => {
    fetch("/api/jurusan")
      .then((r) => r.json())
      .then(setJurusanList)
      .catch(() => {});

    fetch("/api/admin/kelas")
      .then((r) => r.json())
      .then(setKelasList)
      .catch(() => {});
  }, []);

  // Filter kelas based on selected jurusan
  useEffect(() => {
    if (selectedJurusan) {
      // Find jurusan nama from kode
      const jurusanObj = jurusanList.find(j => j.kode === selectedJurusan);
      if (jurusanObj) {
        setFilteredKelasList(
          kelasList.filter((k) => k.jurusanNama === jurusanObj.nama)
        );
      } else {
        setFilteredKelasList([]);
      }
      setSelectedKelas(""); // Reset kelas selection when jurusan changes
    } else {
      setFilteredKelasList([]);
    }
  }, [selectedJurusan, kelasList, jurusanList]);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = await res.json();
          setSession(data);
          setStatus("authenticated");
        } else {
          setStatus("unauthenticated");
          router.push("/login");
        }
      } catch (error) {
        console.error("Error fetching session:", error);
        setStatus("unauthenticated");
        router.push("/login");
      }
    };
    fetchSession();
  }, [router]);

  useEffect(() => {
    if (searchNama.trim() === "") {
      setFilteredSiswaList(siswaList);
    } else {
      const filtered = siswaList.filter((siswa) =>
        siswa.nama.toLowerCase().includes(searchNama.toLowerCase())
      );
      setFilteredSiswaList(filtered);
    }
  }, [searchNama, siswaList]);

  const fetchSiswa = async () => {
    if (!selectedKelas || !selectedJurusan) {
      setErrorMessage("Pilih kelas dan jurusan terlebih dahulu!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    setLoading(true);
    setSearchNama("");
    
    try {
      // selectedKelas is now the full kelas name like "X AKL 1"
      const res = await fetch(
        `/api/siswa?kelas=${encodeURIComponent(selectedKelas)}&jurusan=${encodeURIComponent(selectedJurusan)}`
      );
      
      const data = await res.json();
      
      if (res.ok && Array.isArray(data) && data.length > 0) {
        setSiswaList(data);
        setFilteredSiswaList(data);

        const defaultNilai: { [key: string]: { nilai: string } } = {};
        data.forEach((s: Siswa) => {
          defaultNilai[s.id] = { nilai: "" };
        });
        setNilaiData(defaultNilai);
      } else {
        setErrorMessage(`Tidak ada siswa di kelas ${selectedKelas}`);
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
        setSiswaList([]);
        setFilteredSiswaList([]);
        setNilaiData({});
      }
    } catch (error) {
      console.error("Error fetching siswa:", error);
      setErrorMessage("Gagal mengambil data siswa");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      setSiswaList([]);
      setFilteredSiswaList([]);
      setNilaiData({});
    } finally {
      setLoading(false);
    }
  };

  const handleNilaiChange = (userId: string, field: "nilai", value: string) => {
    const numValue = parseInt(value);
    if (value !== "" && (isNaN(numValue) || numValue < 0 || numValue > 100)) {
      return;
    }

    setNilaiData((prev) => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        [field]: value,
      },
    }));
  };

  const calculateRataRata = (uts: string, uas: string, tugas: string): string => {
    // Not used anymore, kept for compatibility
    return "-";
  };

  const handleSubmit = async (tipeNilai: string) => {
    if (!selectedMapel) {
      setErrorMessage("Pilih mata pelajaran terlebih dahulu!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    if (!tipeNilai) {
      setErrorMessage("Pilih tipe nilai terlebih dahulu!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    const isEmpty = Object.values(nilaiData).every(
      (nilai) => nilai.nilai === ""
    );

    if (isEmpty) {
      setErrorMessage("Tidak ada nilai yang diinput!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    const nilaiEntries: any[] = [];
    
    Object.entries(nilaiData).forEach(([userId, nilai]) => {
      if (nilai.nilai !== "") {
        nilaiEntries.push({
          userId,
          pelajaran: selectedMapel,
          tipe: tipeNilai,
          nilai: parseInt(nilai.nilai),
        });
      }
    });

    const payload = {
      nilaiEntries,
      kelas: selectedKelas,
      jurusan: selectedJurusan,
      pelajaran: selectedMapel
    };

    setSaving(true);
    try {
      const res = await fetch("/api/nilai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccessMessage(`Nilai ${tipeNilai} berhasil disimpan!`);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);

        setSiswaList([]);
        setFilteredSiswaList([]);
        setNilaiData({});
        setSelectedKelas("");
        setSelectedJurusan("");
        setSelectedMapel("");
        setSearchNama("");
      } else {
        const errorData = await res.json();
        setErrorMessage(`Gagal menyimpan nilai: ${errorData.error || errorData.message}`);
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
      }
    } catch (error: any) {
      setErrorMessage("Tidak dapat terhubung ke server!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm("Reset semua nilai?")) {
      const defaultNilai: { [key: string]: { nilai: string } } = {};
      siswaList.forEach((s) => {
        defaultNilai[s.id] = { nilai: "" };
      });
      setNilaiData(defaultNilai);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      router.push("/login");
    }
  };

  return {
    session,
    status,
    
    siswaList,
    filteredSiswaList,
    loading,
    
    selectedKelas,
    setSelectedKelas,
    selectedJurusan,
    setSelectedJurusan,
    selectedMapel,
    setSelectedMapel,
    searchNama,
    setSearchNama,
    
    jurusanList,
    kelasList,
    filteredKelasList,
    
    nilaiData,
    saving,
    
    showSuccess,
    successMessage,
    showError,
    errorMessage,
    
    fetchSiswa,
    handleNilaiChange,
    calculateRataRata,
    handleSubmit,
    handleReset,
    handleLogout,
  };
}