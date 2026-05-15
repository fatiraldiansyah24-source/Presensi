import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Jadwal {
  id: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  kelas: string;
  jurusan: string;
  mapel: string;
  ruangan: string;
}

export function useJadwalLogic() {
  const router = useRouter();
  
  const [session, setSession] = useState<any>(null);
  const [status, setStatus] = useState("loading");
  
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [selectedHari, setSelectedHari] = useState("Senin");
  const [selectedKelas, setSelectedKelas] = useState("");
  const [selectedJurusan, setSelectedJurusan] = useState("");
  const [selectedNomor, setSelectedNomor] = useState("");
  
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [jadwalToDelete, setJadwalToDelete] = useState<Jadwal | null>(null);
  const [deletingJadwalId, setDeletingJadwalId] = useState<string | null>(null);
  

  const [newJadwal, setNewJadwal] = useState({
    hari: "Senin",
    jamMulai: "",
    jamSelesai: "",
    tingkat: "",
    jurusan: "",
    nomorKelas: "",
    mapel: "",
    ruangan: "",
  });
  const [addingJadwal, setAddingJadwal] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

  const fetchJadwal = async () => {
    if (!session?.user?.id) {
      setErrorMessage("Sesi tidak ditemukan");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    setLoading(true);
    
    try {
      let url = `/api/jadwal?guruId=${session.user.id}&hari=${selectedHari}`;
      
      // Build kelas query
      if (selectedKelas && selectedJurusan && selectedNomor) {
        // Specific class: "XI TJKT 2"
        const kelasLengkap = `${selectedKelas} ${selectedJurusan} ${selectedNomor}`;
        url += `&kelas=${encodeURIComponent(kelasLengkap)}`;
      } else if (selectedKelas && selectedJurusan) {
        // All classes in jurusan: "XI TJKT"
        url += `&kelas=${selectedKelas}`;
        url += `&jurusan=${selectedJurusan}`;
      } else if (selectedKelas) {
        // All classes in tingkat: "XI"
        url += `&kelas=${selectedKelas}`;
      } else if (selectedJurusan) {
        url += `&jurusan=${selectedJurusan}`;
      }

      const res = await fetch(url);
      
      if (res.ok) {
        const data = await res.json();
        setJadwalList(Array.isArray(data) ? data : []);
      } else {
        setErrorMessage("Gagal mengambil data jadwal");
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
        setJadwalList([]);
      }
    } catch (error) {
      console.error("Error fetching jadwal:", error);
      setErrorMessage("Tidak dapat terhubung ke server");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      setJadwalList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.id && status === "authenticated") {
      fetchJadwal();
    }
  }, [selectedHari, session, status]);

  const handleAddJadwal = async () => {
    if (!newJadwal.jamMulai || !newJadwal.jamSelesai || !newJadwal.tingkat || 
        !newJadwal.jurusan || !newJadwal.mapel) {
      setErrorMessage("Semua field harus diisi!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    if (!session?.user?.id) {
      setErrorMessage("Sesi tidak ditemukan");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    setAddingJadwal(true);
    try {
      // Gabungkan tingkat, jurusan, nomor jadi format "X RPL 1" atau "X RPL" (tanpa nomor)
      let kelasLengkap = newJadwal.tingkat;
      if (newJadwal.nomorKelas) {
        kelasLengkap = `${newJadwal.tingkat} ${newJadwal.jurusan} ${newJadwal.nomorKelas}`;
      }
      
      const res = await fetch("/api/jadwal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hari: newJadwal.hari,
          jamMulai: newJadwal.jamMulai,
          jamSelesai: newJadwal.jamSelesai,
          kelas: kelasLengkap,
          jurusan: newJadwal.jurusan,
          mapel: newJadwal.mapel,
          ruangan: newJadwal.ruangan,
          guruId: session.user.id,
        }),
      });

      if (res.ok) {
        setSuccessMessage("Jadwal berhasil ditambahkan!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        setNewJadwal({
          hari: "Senin",
          jamMulai: "",
          jamSelesai: "",
          tingkat: "",
          jurusan: "",
          nomorKelas: "",
          mapel: "",
          ruangan: "",
        });
        setShowModal(false);
        fetchJadwal();
      } else {
        const errorData = await res.json();
        setErrorMessage(`Gagal menambahkan jadwal: ${errorData.message}`);
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
      }
    } catch (error: any) {
      setErrorMessage("Tidak dapat terhubung ke server!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setAddingJadwal(false);
    }
  };

  const openDeleteModal = (jadwal: Jadwal) => {
    setJadwalToDelete(jadwal);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setJadwalToDelete(null);
  };

  const confirmDeleteJadwal = async () => {
    if (!jadwalToDelete) return;

    console.log('\n========================================');
    console.log('🗑️ FRONTEND: Attempting to delete jadwal');
    console.log('========================================');
    console.log('Jadwal Details:', {
      id: jadwalToDelete.id,
      mapel: jadwalToDelete.mapel,
      kelas: jadwalToDelete.kelas,
      hari: jadwalToDelete.hari,
      jamMulai: jadwalToDelete.jamMulai,
      jamSelesai: jadwalToDelete.jamSelesai,
    });
    
    setDeletingJadwalId(jadwalToDelete.id);
    try {
      const deleteUrl = `/api/jadwal?id=${jadwalToDelete.id}`;
      console.log('📤 DELETE URL:', deleteUrl);
      console.log('⏳ Sending DELETE request...');
      
      const startTime = Date.now();
      const res = await fetch(deleteUrl, {
        method: "DELETE",
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
        },
      });
      const endTime = Date.now();

      console.log('📥 Response received:', {
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
        duration: `${endTime - startTime}ms`,
      });

      if (res.ok) {
        const responseData = await res.json();
        console.log('✅ DELETE SUCCESSFUL!');
        console.log('Response Data:', responseData);
        
        const updatedList = jadwalList.filter((j) => j.id !== jadwalToDelete.id);
        console.log('📝 Updated list:', {
          before: jadwalList.length,
          after: updatedList.length,
          removed: jadwalList.length - updatedList.length,
        });
        
        setJadwalList(updatedList);
        closeDeleteModal();
        
        setSuccessMessage("Jadwal berhasil dihapus!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        
        console.log('✅ UI updated successfully');
        console.log('========================================\n');
      } else {
        const errorData = await res.json();
        console.error('❌ DELETE FAILED!');
        console.error('Status:', res.status);
        console.error('Error Data:', errorData);
        console.error('========================================\n');
        
        setErrorMessage(`Gagal menghapus jadwal: ${errorData.message || errorData.error}`);
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
      }
    } catch (error: any) {
      console.error('\n❌❌❌ FRONTEND ERROR ❌❌❌');
      console.error('Error Type:', error.constructor.name);
      console.error('Error Message:', error.message);
      console.error('Error Stack:', error.stack);
      console.error('========================================\n');
      
      setErrorMessage("Tidak dapat terhubung ke server!");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setDeletingJadwalId(null);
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
    
    jadwalList,
    loading,
    
    selectedHari,
    setSelectedHari,
    selectedKelas,
    setSelectedKelas,
    selectedJurusan,
    setSelectedJurusan,
    selectedNomor,
    setSelectedNomor,
    
    showModal,
    setShowModal,
    showDeleteModal,
    jadwalToDelete,
    deletingJadwalId,
    
    newJadwal,
    setNewJadwal,
    addingJadwal,
    
    showSuccess,
    successMessage,
    showError,
    errorMessage,
  
    fetchJadwal,
    handleAddJadwal,
    openDeleteModal,
    closeDeleteModal,
    confirmDeleteJadwal,
    handleLogout,
  };
}