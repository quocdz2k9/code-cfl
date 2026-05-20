const WORKER_URL = "https://small-dust-79e5.khosharecodevn.workers.dev/";

export interface RedeemResponse {
  returnCode?: number;
  returnMessage?: string;
  returnMessage_?: string;
  error?: string;
}

export interface RoleData {
  roleID: string;
  roleName: string;
  level: string;
}

export async function redeemCode(roleId: string, code: string): Promise<RedeemResponse> {
  const response = await fetch(WORKER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ roleId, code })
  });
  return response.json();
}

export async function fetchRoleInfo(targetId: string): Promise<{ success: boolean; data?: RoleData; msg: string }> {
  try {
    const response = await fetch(WORKER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        platform: "mobile",
        clientKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJjIjoiMTAxMDQ5IiwiYSI6IjEwMTA0OSIsInMiOjF9.gRZXpz23XDuCB_Px8INGXldSlaGiCCsuIvw5dfjuXEY",
        loginType: "9",
        lang: "VI",
        jtoken: "",
        userID: "",
        serverID: "",
        roleID: targetId,
        roleName: targetId,
        getVgaId: "0"
      })
    });

    const result = await response.json();

    if (result.returnCode === 1 && result.data) {
      return {
        success: true,
        data: {
          roleID: String(result.data.roleId || result.data.roleID || targetId),
          roleName: String(result.data.roleName || "Nạn nhân"),
          level: String(result.data.info?.level || result.data.level || "N/A")
        },
        msg: result.returnMessage || "Thành công"
      };
    } else {
      return {
        success: false,
        msg: result.returnMessage || "Nhân vật không được tìm thấy."
      };
    }
  } catch (error: any) {
    return {
      success: false,
      msg: "Lỗi kết nối hệ thống tra cứu: " + error.message
    };
  }
}

