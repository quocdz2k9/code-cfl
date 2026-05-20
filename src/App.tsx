import { useState, useEffect } from 'react';
import { ListPlus, Play, Users, X, Clipboard, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import Navbar from './components/Navbar';
import { useTheme } from './hooks/useTheme';
import { redeemCode, fetchRoleInfo } from './api/redeem';
import type { RoleData } from './api/redeem';

interface LogItem {
  status: 'success' | 'fail';
  text: string;
}

const defaultCodes = [
  "CFLGAMEOFTHEYEAR", "CFLCAMXUC03", "CFLALLSTAR", "MUNGLE3004", "CFLSHOOTFORWIN",
  "MELOWINNER", "CFL500VOTE", "TOIYEUCFL", "1000CFLVOTE", "LIKE500KCFL",
  "CFLTOP1APP", "CFLTOP1GG", "TOP1APPLECFL", "BAOLAOBLABLA", "SMILEGGCOLEN",
  "VOTAYSMILEGG", "SMILEGGWIN", "SMILEGGCFL", "SMILEGG500VIEW", "SMILEGGSMILE",
  "BAOLAOCFL4", "BAOLAOLIVESTR", "BAOLAO10DIEM", "ZOZOMAIDINH", "SIEUNHANZOZO",
  "ZOZOCFL20", "3000SHOWMCRTV", "XATHUZOZO", "ZOZOREACH500", "ZOZOVODICH",
  "TOANDANF11", "2026CFLKHAIHOA", "HUYENTHOAICF", "LIKE1KOBCFL", "HANOI1KXCAUVS",
  "HANOI2KX5AUVS", "HANOI3KXCPMMN", "DANANG1KMX92WK", "HCM1KASPO29S", "HCM3KASMCSS",
  "HCM4KAS99DNS", "YUNY2CCU", "LIVES5CCU", "NANZB2CCU", "APRIL1500FOOL",
  "APRILFOOL1000", "HAPPYAPRILFOOL", "500VIEWCRTSHW", "BAOLAOFOOL", "BAOLAOSPY",
  "BAOLAOMASOI", "BAOLAOC4BL", "BAOLAOGRC4", "BAOLAOVUIVE", "CFLGAMEVERSE",
  "CFLFORYOURDAY", "CFLVOTINGTIME", "CRTREACH1000V", "2000LIVEVWCRT", "MEEEELOOO",
  "VUYPWAMELO", "HELLOMELO", "MELOTOP1CFL", "500MELO500", "HCM2KASP929S",
  "CFLPLAYNOW", "CFLMAIDINH02", "THANTOCCFL01"
];

const errorTranslations: Record<string, string> = {
  "Success": "Thành công!",
  "Active code: campaign status not active": "Chiến dịch đã kết thúc",
  "Active code fail": "Mã không hợp lệ",
  "Active code: other error": "Lỗi không xác định",
  "Active code: user code management quantity exhausted": "Bạn đã sử dụng mã này rồi",
  "Account not online or not exist": "Tài khoản không tồn tại hoặc đang không online.",
  "1002": "Không tìm thấy thông tin nhân vật. Vui lòng kiểm tra lại.",
  "2102": "Nhận quà không thành công. Vui lòng kiểm tra lại mã.",
  "2105": "Không tìm thấy nhân vật hoặc nhân vật đang offline.",
  "2106": "Mã này không tồn tại. Vui lòng kiểm tra lại.",
  "2107": "Mã này đã hết hạn. Vui lòng kiểm tra lại.",
  "2108": "Mã này đã được sử dụng. Vui lòng kiểm tra lại.",
  "2109": "Bạn đã nhận loại mã này rồi.",
  "2110": "Bạn đã nhập trùng loại mã hoặc mã này đã được sử dụng.",
  "2111": "Nhận quà không thành công. Vui lòng kiểm tra lại mã.",
  "2112": "Nhận quà không thành công. Vui lòng kiểm tra lại mã.",
  "2113": "Không tìm thấy thông tin nhân vật. Vui lòng kiểm tra lại.",
  "2114": "Tài khoản của bạn đã bị khóa.",
  "2115": "Định dạng mã không hợp lệ. Vui lòng kiểm tra lại.",
  "2116": "Không tìm thấy dữ liệu.",
  "2117": "Mã này đã đạt giới hạn lượt nhập.",
  "2118": "Nhận quà không thành công.",
  "2119": "Mã này không hợp lệ. Vui lòng kiểm tra lại.",
  "2120": "Lỗi khi nhận quà. Vui lòng kiểm tra lại mã.",
  "2121": "Bạn đã vượt quá số lần nhập cho loại mã này.",
  "2122": "Lỗi khi nhận quà. Vui lòng kiểm tra lại mã.",
  "2126": "Mã này không áp dụng cho máy chủ của bạn.",
  "2127": "Bạn đã nhận mã cho chuỗi sự kiện này rồi.",
  "2129": "Không thành công. Bạn đã hết lượt nhập code trong ngày.",
  "2130": "Game đang bảo trì, vui lòng thử lại sau."
};

function translateMessage(msg: string): string {
  if (!msg) return "Lỗi không xác định";
  const cleanMsg = String(msg).trim();
  return errorTranslations[cleanMsg] || cleanMsg;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [roleId, setRoleId] = useState('');
  const [rawCodes, setRawCodes] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [statusType, setStatusType] = useState<'running' | 'stopped' | 'success' | 'fail' | null>(null);
  const [allLogs, setAllLogs] = useState<LogItem[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'success' | 'fail'>('all');
  const [buttonText, setButtonText] = useState('Xác Nhận Đổi Code');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInputId, setModalInputId] = useState('');
  const [savedRoles, setSavedRoles] = useState<RoleData[]>(() => {
    try {
      const saved = localStorage.getItem('saved_roles');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] !== 'object') {
        localStorage.removeItem('saved_roles');
        return [];
      }
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });
  const [modalAlert, setModalAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    localStorage.setItem('saved_roles', JSON.stringify(savedRoles));
  }, [savedRoles]);

  const handleQuickAdd = () => setRawCodes(defaultCodes.join('\n'));

  const handlePasteModal = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setModalInputId(text.trim());
    } catch (err) {
      alert("Không thể truy cập bộ nhớ tạm. Hãy dán thủ công.");
    }
  };

  const handleClearModalInput = () => {
    setModalInputId('');
    setModalAlert(null);
  };

  const handleSaveRole = async () => {
    const targetId = modalInputId.trim();
    if (!targetId) {
      setModalAlert({ type: 'error', msg: 'Vui lòng nhập ID trước khi lưu!' });
      return;
    }

    if (savedRoles.some(r => r.roleID === targetId)) {
      setModalAlert({ type: 'error', msg: 'ID nhân vật này đã có trong danh sách!' });
      return;
    }

    setIsSearching(true);
    setModalAlert(null);

    const res = await fetchRoleInfo(targetId);
    setIsSearching(false);

    if (res.success && res.data) {
      setSavedRoles(prev => [...prev, res.data!]);
      setModalAlert({ type: 'success', msg: `Lưu thành công: ${res.data.roleName} (Lv.${res.data.level})` });
      setModalInputId('');
    } else {
      setModalAlert({ type: 'error', msg: res.msg });
    }
  };

  const handleDeleteRole = (idToDelete: string, name: string) => {
    const confirmDelete = window.confirm(`Bạn có chắc chắn muốn xóa nhân vật "${name}" (${idToDelete}) khỏi danh sách không?`);
    if (confirmDelete) {
      setSavedRoles(prev => prev.filter(r => r.roleID !== idToDelete));
    }
  };

  const handleSelectRoleFromList = (id: string) => {
    setRoleId(id);
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRunning) return;

    const trimmedRoleId = roleId.trim();
    const codesList = rawCodes.split('\n').map(c => c.trim()).filter(c => c.length > 0);

    if (codesList.length === 0) {
      alert('Vui lòng nhập ít nhất một mã giftcode!');
      return;
    }

    setIsRunning(true);
    setAllLogs([]);
    setFilterType('all');
    setStatusType('running');
    setStatusText(`ĐANG CHẠY (0/${codesList.length})`);

    let successCount = 0;
    let failCount = 0;
    let stopProcessing = false;
    const initialLogs: LogItem[] = [];

    for (let i = 0; i < codesList.length; i++) {
      if (stopProcessing) break;

      const currentCode = codesList[i];
      setButtonText(`Đang xử lý: ${i + 1}/${codesList.length}...`);
      setStatusText(`ĐANG CHẠY (${i + 1}/${codesList.length})`);

      try {
        const data = await redeemCode(trimmedRoleId, currentCode);

        if (data.message === "Success") {
          successCount++;
          initialLogs.push({ status: 'success', text: `[${currentCode}] -> ${translateMessage(data.message)}` });
        } else {
          failCount++;
          const rawMsg = data.message || data.description || data.error || '';
          initialLogs.push({ status: 'fail', text: `[${currentCode}] -> ${translateMessage(rawMsg)}` });

          if (["Account not online or not exist", "2105", "2113", "1002"].includes(rawMsg)) {
            stopProcessing = true;
            initialLogs.push({ status: 'fail', text: `[HỆ THỐNG] -> Phát hiện sai ID nhân vật. Dừng chạy lập tức!` });
          }
        }
      } catch (error: any) {
        failCount++;
        initialLogs.push({ status: 'fail', text: `[${currentCode}] -> LỖI MẠNG: ${error.message}` });
      }

      setAllLogs([...initialLogs]);
    }

    if (stopProcessing) {
      setStatusType('stopped');
      setStatusText(`ĐÃ DỪNG (Sai ID Nhân Vật)`);
    } else if (failCount === 0) {
      setStatusType('success');
      setStatusText(`HOÀN THÀNH (Thành công: ${successCount})`);
    } else {
      setStatusType('fail');
      setStatusText(`HOÀN THÀNH (Thành công: ${successCount} | Thất bại: ${failCount})`);
    }

    setIsRunning(false);
    setButtonText('Xác Nhận Đổi Code');
  };

  const filteredLogs = allLogs.filter(l => {
    if (filterType === 'success') return l.status === 'success';
    if (filterType === 'fail') return l.status === 'fail';
    return true;
  });

  return (
    <div className="min-h-screen bg-white text-neutral-900 dark:bg-black dark:text-neutral-100 transition-colors duration-200" style={{ backgroundImage: 'radial-gradient(var(--bg-grid-color, rgba(0, 0, 0, 0.05)) 1px, transparent 0)', backgroundSize: '24px 24px' }}>
      <Navbar theme={theme} toggleTheme={toggleTheme} />

      <main className="max-w-lg mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-center mb-8 tracking-tight">Nhập Giftcode Game</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="roleId" className="block text-sm font-semibold">Role ID Nhân Vật:</label>
              <button
                type="button"
                onClick={() => { setIsModalOpen(true); setModalAlert(null); }}
                className="text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                Danh sách ID ({savedRoles.length})
              </button>
            </div>
            <input
              type="text"
              id="roleId"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              placeholder="Nhập Role ID hoặc chọn từ danh sách"
              required
              disabled={isRunning}
              className="w-full px-4 py-2.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-600 transition-all disabled:opacity-50"
            />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="code" className="block text-sm font-semibold">Mã Giftcode (Mỗi dòng 1 mã):</label>
              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={isRunning}
                className="text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:underline flex items-center gap-1 disabled:opacity-50 cursor-pointer"
              >
                <ListPlus className="w-3.5 h-3.5" />
                Nhập nhanh danh sách
              </button>
            </div>
            <textarea
              id="code"
              value={rawCodes}
              onChange={(e) => setRawCodes(e.target.value)}
              placeholder="Dán danh sách code tại đây&#10;Code1&#10;Code2&#10;Code3"
              required
              disabled={isRunning}
              className="w-full h-32 px-4 py-2.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-600 font-mono resize-y transition-all disabled:opacity-50"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={isRunning}
            className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-black rounded-lg text-base font-bold transition-colors disabled:bg-neutral-200 dark:disabled:bg-neutral-800 disabled:text-neutral-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {!isRunning && <Play className="w-4 h-4 fill-current" />}
            {buttonText}
          </button>
        </form>

        {statusType && (
          <div className="mt-8 space-y-4">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide border
              ${statusType === 'running' ? 'bg-neutral-50 text-neutral-800 border-neutral-200 dark:bg-neutral-900 dark:text-neutral-300 dark:border-neutral-700' : ''}
              ${statusType === 'stopped' || statusType === 'fail' ? 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/50' : ''}
              ${statusType === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50' : ''}
            `}>
              {statusText}
            </div>
            
            <div>
              <div className="text-xs font-semibold mb-2 opacity-60">Bộ lọc hiển thị:</div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setFilterType('all')}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${filterType === 'all' ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-neutral-100 dark:border-neutral-100 dark:text-black' : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'}`}
                >
                  Tổng ({allLogs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('success')}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${filterType === 'success' ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-neutral-100 dark:border-neutral-100 dark:text-black' : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'}`}
                >
                  Thành công ({allLogs.filter(l => l.status === 'success').length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('fail')}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${filterType === 'fail' ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-neutral-100 dark:border-neutral-100 dark:text-black' : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'}`}
                >
                  Thất bại ({allLogs.filter(l => l.status === 'fail').length})
                </button>
              </div>
            </div>

            <textarea
              value={filteredLogs.map(l => l.text).join('\n') + (filteredLogs.length > 0 ? '\n' : '')}
              readOnly
              className="w-full h-44 p-4 rounded-lg bg-neutral-950 text-neutral-200 border border-neutral-800 font-mono text-xs leading-relaxed resize-y focus:outline-none"
            ></textarea>
          </div>
        )}
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-900 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            
            <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-900 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Users className="w-4 h-4" />
                Quản lý Danh sách ID
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="space-y-2">
                <label className="block text-xs font-bold tracking-wide uppercase opacity-60">Thêm nhân vật mới:</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={modalInputId}
                      onChange={(e) => setModalInputId(e.target.value)}
                      placeholder="Nhập ID nhân vật"
                      className="w-full pl-3 pr-16 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-600 transition-all"
                    />
                    <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handlePasteModal}
                        title="Dán từ bộ nhớ tạm"
                        className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded transition-colors cursor-pointer"
                      >
                        <Clipboard className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleClearModalInput}
                        title="Xóa trống nhập liệu"
                        className="p-1 text-neutral-400 hover:text-red-500 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveRole}
                    disabled={isSearching}
                    className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-black font-bold text-sm rounded-lg transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {isSearching ? 'Đang tìm...' : 'Lưu ID'}
                  </button>
                </div>
              </div>

              {modalAlert && (
                <div className={`p-3 rounded-lg text-xs font-medium flex items-start gap-2 border animate-fade-in
                  ${modalAlert.type === 'success' 
                    ? 'bg-emerald-50/50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:text-emerald-400' 
                    : 'bg-red-50/50 border-red-200 text-red-800 dark:bg-red-950/20 dark:border-red-900/50 dark:text-red-400'
                  }
                `}>
                  {modalAlert.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{modalAlert.msg}</span>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold tracking-wide uppercase opacity-60">Danh sách đã lưu ({savedRoles.length}):</label>
                {savedRoles.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-lg text-xs opacity-50">
                    Chưa có ID nào được lưu.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[30vh] overflow-y-auto pr-1">
                    {savedRoles.map((role) => (
                      <div 
                        key={role.roleID} 
                        className="group flex items-center justify-between p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-900 bg-neutral-50/50 dark:bg-neutral-900/30 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all text-sm"
                      >
                        <div 
                          onClick={() => handleSelectRoleFromList(role.roleID)}
                          className="flex-1 min-w-0 cursor-pointer pr-2"
                        >
                          <div className="flex items-center gap-2 font-bold truncate">
                            <span className="text-neutral-900 dark:text-neutral-100">{role.roleName}</span>
                            <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                              Lv.{role.level}
                            </span>
                          </div>
                          <div className="text-xs opacity-50 font-mono mt-0.5">ID: {role.roleID}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRole(role.roleID, role.roleName)}
                          className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
