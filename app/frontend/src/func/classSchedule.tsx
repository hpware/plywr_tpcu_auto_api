import { useState } from "react";
import TopBar from "../../components/TopBar";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { i } from "../../../../playwright-report/trace/assets/defaultSettingsView-BEpdCv1S";

interface Course {
  name: string | undefined;
  location: string | undefined;
  class: string | undefined;
  teacher: string | undefined;
  time: "一" | "二" | "三" | "四" | "五" | "六" | "日";
  period: number;
}

export default function ClassSchedule() {
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");
  const [classSchedule, setClassSchedule] = useState<Course[]>([]);

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // @ts-ignore
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 3) {
      setYear(value);
    }
  }; //getClassSchedule

  const handleSubmit = () => {
    toast.promise(
      async () => {
        if (year.length === 3 && semester) {
          console.log(
            `Fetching schedule for year: ${year}, semester: ${semester}`,
          );

          // Get credentials from localStorage
          const username = localStorage.getItem("username");
          const password = localStorage.getItem("pwd");

          if (!username || !password) {
            throw new Error("找不到登入資訊，請重新登入");
          }

          // Make API call to get class schedule
          const response = await fetch("/api/getClassSchedule", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              username,
              password,
              year,
              semester,
            }),
          });

          const result = (await response.json()) as {
            success?: boolean;
            data?: any;
            message?: string;
            error?: string;
            accountId?: string;
          };

          if (!result.success) {
            throw new Error(result.message || result.error || "查詢失敗");
          }

          console.log("Class schedule data:", result.data);

          // TODO: Display the schedule data in the UI
          // For now, just return success with course count
          const courseCount = result.data?.courses?.length || 0;
          setClassSchedule(result.data?.courses);
          return `成功取得課表`;
        } else {
          throw new Error("請輸入完整的學年度（3位數）並選擇學期");
        }
      },
      {
        loading: "查詢中...",
        success: (message) => message,
        error: (error) => `查詢失敗: ${error.message}`,
      },
    );
  };

  return (
    <div className="classSchedule">
      <TopBar />
      <div className="pt-4 pl-4 space-y-4">
        <div>
          <label className="block mb-2 font-medium">
            你想查什麼時候的課表?
          </label>

          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="xs:mx-0">
              <label className="block text-sm text-gray-600 mb-1">學年度</label>
              <input
                type="text"
                value={year}
                onChange={handleYearChange}
                placeholder="例如: 114"
                className="border border-gray-300 rounded px-3 py-2 w-32 xs:mx-0"
                maxLength={4}
              />
            </div>

            <div className="xs:mx-0">
              <label className="block text-sm text-gray-600 mb-1">學期</label>
              <select
                value={semester}
                // @ts-ignore
                onChange={(e) => setSemester(e.target.value)}
                className="cs border border-gray-300 rounded px-3 py-2 xs:mx-0"
              >
                <option value="">選擇學期</option>
                <option value="1">第一學期</option>
                <option value="2">第二學期</option>
              </select>
            </div>

            <div className="md:pt-6">
              <button onClick={handleSubmit} className="cs">
                查詢
              </button>
            </div>
          </div>
        </div>
        <div>
          {classSchedule.length > 0 && (
            <div className="overflow-x-auto">
              <table className="text-xs border-collapse border border-gray-300 mx-1">
                <thead>
                  <tr className="bg-amber-700 text-white">
                    <th className=""></th>
                    <th className="sidebarSchedule">一</th>
                    <th className="sidebarSchedule">二</th>
                    <th className="sidebarSchedule">三</th>
                    <th className="sidebarSchedule">四</th>
                    <th className="sidebarSchedule">五</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 9 }, (_, periodIndex) => {
                    const period = periodIndex + 1;
                    const days = ["一", "二", "三", "四", "五"] as const;

                    //if ()

                    return (
                      <tr key={period} className="hover:bg-gray-50">
                        <td className="border border-amber-800 px-2 py-1 text-center font-bold bg-amber-300">
                          {period}
                        </td>
                        {days.map((day) => {
                          const course = classSchedule.find(
                            (c) => c.time === day && c.period === period,
                          );

                          return (
                            <td
                              key={`${day}-${period}`}
                              className={`border border-amber-800 px-1 py-1 ${
                                course?.name ? "bg-amber-100" : ""
                              }`}
                            >
                              {course?.name ? (
                                <div className="text-lg">
                                  <div className=" text-black mb-0.5">
                                    {course.name}
                                  </div>
                                  {course.teacher && (
                                    <div className="text-gray-600">
                                      {course.teacher}
                                    </div>
                                  )}
                                  {course.location && (
                                    <div className="text-gray-500">
                                      {course.location}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-gray-300 text-center">
                                  -
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="mt-4 text-sm text-gray-600">
                共 {classSchedule.filter((c) => c.name && c.name.trim()).length}{" "}
                門課程
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
