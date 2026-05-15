import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

interface Siswa {
  id: string;
  nama: string;
  nisn: string;
  kelas: string;
  jurusan: string;
  jenis_kelamin: string;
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

export function useAbsenLogic() {
  const router = useRouter();

  const [session, setSession] = useState<any>(null);
  const [status, setStatus] = useState("loading");
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [filteredSiswaList, setFilteredSiswaList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState(""); // Untuk tingkat (X, XI, XII)
  const [selectedJurusan, setSelectedJurusan] = useState("");
  const [selectedNomor, setSelectedNomor] = useState(""); // Untuk nomor kelas (1, 2, 3, dst)
  const [searchNama, setSearchNama] = useState("");
  const [absenData, setAbsenData] = useState<{
    [key: string]: "HADIR" | "ALPA" | "SAKIT" | "IZIN";
  }>({});
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [siswaToDelete, setSiswaToDelete] = useState<Siswa | null>(null);
  const [deletingSiswaId, setDeletingSiswaId] = useState<string | null>(null);

  const [newSiswa, setNewSiswa] = useState({
    nama: "",
    nisn: "",
    tingkat: "",
    jurusan: "",
    nomorKelas: "",
    jenis_kelamin: "L",
    password: "",
  });

  const [addingSiswa, setAddingSiswa] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");


  const [jurusanList, setJurusanList] = useState<JurusanItem[]>([]);
  const [kelasList, setKelasList] = useState<KelasItem[]>([]);
  const [filteredKelasList, setFilteredKelasList] = useState<KelasItem[]>([]);


  useEffect(() => {
    fetch("/api/jurusan")
      .then((r) => r.json())
      .then(setJurusanList)
      .catch(() => {});

    fetch("/api/admin/kelas")
      .then((r) => r.json())
      .then((data) => {
        setKelasList(data);
        setFilteredKelasList(data); // Load all kelas by default
      })
      .catch(() => {});
  }, []);


  // Remove the filter logic - show all kelas
  // useEffect(() => {
  //   if (selectedJurusan) {
  //     setFilteredKelasList(
  //       kelasList.filter((k) => k.jurusanNama === selectedJurusan)
  //     );
  //     setSelectedKelas(""); 
  //   } else {
  //     setFilteredKelasList([]);
  //   }
  // }, [selectedJurusan, kelasList]);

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
    if (!selectedKelas || !selectedJurusan || !selectedNomor) {
      setErrorMessage("Pilih tingkat, jurusan, dan nomor kelas terlebih dahulu!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    setLoading(true);
    setSearchNama("");

    try {
      // Gabungkan tingkat, jurusan, nomor menjadi format "X RPL 1"
      const kelasLengkap = `${selectedKelas} ${selectedJurusan} ${selectedNomor}`;
      
      const res = await fetch(
        `/api/siswa?kelas=${encodeURIComponent(kelasLengkap)}&jurusan=${encodeURIComponent(selectedJurusan)}`
      );

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();

      if (Array.isArray(data) && data.length > 0) {
        setSiswaList(data);
        setFilteredSiswaList(data);
        const defaultAbsen: { [key: string]: "HADIR" | "ALPA" | "SAKIT" | "IZIN" } = {};
        data.forEach((s: Siswa) => {
          defaultAbsen[s.id] = "HADIR";
        });
        setAbsenData(defaultAbsen);
      } else {
        const kelasLengkap = `${selectedKelas} ${selectedJurusan} ${selectedNomor}`;
        setErrorMessage(`Tidak ada siswa di kelas ${kelasLengkap}`);
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
        setSiswaList([]);
        setFilteredSiswaList([]);
        setAbsenData({});
      }
    } catch (error) {
      console.error("Error fetching siswa:", error);
      setErrorMessage("Gagal mengambil data siswa");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      setSiswaList([]);
      setFilteredSiswaList([]);
      setAbsenData({});
    } finally {
      setLoading(false);
    }
  };

  const handleAddSiswa = async () => {
    if (!newSiswa.nama || !newSiswa.nisn || !newSiswa.tingkat || !newSiswa.jurusan || !newSiswa.nomorKelas) {
      setErrorMessage("Semua field harus diisi!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    if (newSiswa.nisn.length !== 10 || isNaN(Number(newSiswa.nisn))) {
      setErrorMessage("NISN harus berupa 10 digit angka!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    setAddingSiswa(true);
    try {
      // Gabungkan tingkat, jurusan, nomor menjadi format "X RPL 1"
      const kelasLengkap = `${newSiswa.tingkat} ${newSiswa.jurusan} ${newSiswa.nomorKelas}`;
      
      const payload = {
        nama: newSiswa.nama,
        nisn: newSiswa.nisn,
        kelas: kelasLengkap,
        jurusan: newSiswa.jurusan,
        jenis_kelamin: newSiswa.jenis_kelamin || "L",
        password: newSiswa.password || newSiswa.nisn,
      };

      const res = await fetch("/api/siswa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccessMessage("Siswa berhasil ditambahkan!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        setNewSiswa({
          nama: "",
          nisn: "",
          tingkat: "",
          jurusan: "",
          nomorKelas: "",
          jenis_kelamin: "L",
          password: "",
        });
        setShowModal(false);

        if (selectedKelas === kelasLengkap && selectedJurusan === newSiswa.jurusan) {
          fetchSiswa();
        }
      } else {
        const errorData = await res.json();
        setErrorMessage(`Gagal menambahkan siswa: ${errorData.message || errorData.error}`);
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
      }
    } catch (error: any) {
      setErrorMessage("Tidak dapat terhubung ke server!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setAddingSiswa(false);
    }
  };

  const openDeleteModal = (siswa: Siswa) => {
    setSiswaToDelete(siswa);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSiswaToDelete(null);
  };

  const confirmDeleteSiswa = async () => {
    if (!siswaToDelete) return;

    setDeletingSiswaId(siswaToDelete.id);
    try {
      const res = await fetch(`/api/siswa?id=${siswaToDelete.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        const updatedList = siswaList.filter((s) => s.id !== siswaToDelete.id);
        setSiswaList(updatedList);
        setFilteredSiswaList(updatedList);
        const { [siswaToDelete.id]: removed, ...restAbsen } = absenData;
        setAbsenData(restAbsen);
        closeDeleteModal();
        setSuccessMessage("Siswa berhasil dihapus!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        const errorData = await res.json();
        setErrorMessage(`Gagal menghapus siswa: ${errorData.message || errorData.error}`);
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
      }
    } catch (error: any) {
      console.error("Error deleting:", error);
      setErrorMessage("Tidak dapat terhubung ke server!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setDeletingSiswaId(null);
    }
  };

  const handleAbsenChange = (
    userId: string,
    status: "HADIR" | "ALPA" | "SAKIT" | "IZIN"
  ) => {
    setAbsenData((prev) => ({ ...prev, [userId]: status }));
  };

  const handleSubmit = async (tanggal?: string) => {
    if (Object.keys(absenData).length === 0) {
      setErrorMessage("Tidak ada data absensi!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    setSaving(true);
    try {
      const kelasLengkap = `${selectedKelas} ${selectedJurusan} ${selectedNomor}`;
      
      const res = await fetch("/api/absen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          absenData,
          kelas: kelasLengkap,
          jurusan: selectedJurusan,
          tanggal,
        }),
      });

      if (res.ok) {
        setSuccessMessage("Absensi berhasil disimpan!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        setSiswaList([]);
        setFilteredSiswaList([]);
        setAbsenData({});
        setSelectedKelas("");
        setSelectedJurusan("");
        setSelectedNomor("");
        setSearchNama("");
      } else {
        const errorData = await res.json();
        setErrorMessage(`Gagal menyimpan absensi: ${errorData.message || errorData.error}`);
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
    if (confirm("Reset semua pilihan absensi?")) {
      const defaultAbsen: { [key: string]: "HADIR" | "ALPA" | "SAKIT" | "IZIN" } = {};
      siswaList.forEach((s) => {
        defaultAbsen[s.id] = "HADIR";
      });
      setAbsenData(defaultAbsen);
    }
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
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
    selectedNomor,
    setSelectedNomor,
    searchNama,
    setSearchNama,
    absenData,
    saving,
    showModal,
    setShowModal,
    showDeleteModal,
    siswaToDelete,
    deletingSiswaId,
    newSiswa,
    setNewSiswa,
    addingSiswa,
    showSuccess,
    successMessage,
    showError,
    errorMessage,
    fetchSiswa,
    handleAddSiswa,
    openDeleteModal,
    closeDeleteModal,
    confirmDeleteSiswa,
    handleAbsenChange,
    handleSubmit,
    handleReset,
    handleLogout,

    jurusanList,
    filteredKelasList,
  };
}