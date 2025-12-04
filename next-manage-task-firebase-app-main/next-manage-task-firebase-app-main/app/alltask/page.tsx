/* eslint-disable @next/next/no-img-element */
"use client";

import Image from "next/image";
import logo from "./../../assets/logo.png";
import Link from "next/link";
import { useState, useEffect } from "react";
import { firebasedb } from "@/lib/firebaseConfig";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import Swal from "sweetalert2";

type Task = {
  id: string;
  title: string;
  detail: string;
  iscompleted: boolean;
  image_url: string;
  created_at: string;
  update_at: string;
};

export default function Page() {
  const [tasks, setTasks] = useState<Task[]>([]);

  // ดึงข้อมูลจาก Firestore
  const fetchTasks = async () => {
    try {
      const querySnapshot = await getDocs(collection(firebasedb, "task"));
      const taskList: Task[] = querySnapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as Task[];
      setTasks(taskList);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const querySnapshot = await getDocs(collection(firebasedb, "task"));
        const taskList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setTasks(taskList as Task[]);
      } catch (error) {
        console.error("เกิดข้อผิดพลาดในการดึงข้อมูล:", error);
      }
    };

    // เรียกใช้งานเมื่อ component โหลดครั้งแรก
    fetchTasks();
  }, []);

  // ลบข้อมูลออกจาก Firestore
  const handleDelete = async (task: Task) => {
    const result = await Swal.fire({
      title: `คุณแน่ใจที่จะลบงานนี้หรือไม่?`,
      html: `<b>งานที่ต้องทำ:</b> ${task.title}<br/><b>รายละเอียด:</b> ${task.detail}`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "ลบ",
      cancelButtonText: "ยกเลิก",
    });

    if (result.isConfirmed) {
      try {
        await deleteDoc(doc(firebasedb, "task", task.id));
        setTasks((prev) => prev.filter((t) => t.id !== task.id));
        Swal.fire({
          icon: "success",
          title: "ลบงานสำเร็จ!",
          showConfirmButton: false,
          timer: 1200,
        });
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: (error as Error).message,
        });
      }
    }
  };

  return (
    <div className="flex flex-col w-10/12 mx-auto min-h-screen mb-10">
      <div className="flex flex-col items-center mt-20">
        <Image src={logo} alt="Logo" width={150} height={150} />
        <h1 className="text-2xl font-bold mt-5">Manage Task App firebase</h1>
        <h1 className="text-2xl font-bold">บันทึกงานที่ต้องทำ</h1>
      </div>

      <div className="flex justify-end">
        <Link
          href="/addtask"
          className="mt-7 bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded"
        >
          เพิ่มงาน
        </Link>
      </div>

      <div className="flex flex-col mt-10">
        <table className="min-w-full border border-black text-sm">
          <thead>
            <tr>
              <th className="border border-black p-2">รูป</th>
              <th className="border border-black p-2">งานที่ต้องทำ</th>
              <th className="border border-black p-2">รายละเอียด</th>
              <th className="border border-black p-2">สถานะ</th>
              <th className="border border-black p-2">วันที่เพิ่ม</th>
              <th className="border border-black p-2">วันที่แก้ไข</th>
              <th className="border border-black p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="border border-black text-center">
                <td className="border border-black p-2">
                  {task.image_url ? (
                    <img
                      src={task.image_url}
                      alt={task.title}
                      width={50}
                      height={50}
                      className="mx-auto rounded"
                    />
                  ) : (
                    "ไม่มีรูป"
                  )}
                </td>
                <td className="border border-black p-2">{task.title}</td>
                <td className="border border-black p-2">{task.detail}</td>
                <td
                  className={`border border-black p-2 ${
                    task.iscompleted ? "bg-green-300" : "bg-red-300"
                  }`}
                >
                  {task.iscompleted ? "Complete" : "Incomplete"}
                </td>
                <td className="border border-black p-2">
                  {new Date(task.created_at).toLocaleString()}
                </td>
                <td className="border border-black p-2">
                  {new Date(task.update_at).toLocaleString()}
                </td>
                <td className="border border-black p-2">
                  <Link
                    href={`/edittask/${task.id}`}
                    className="mr-2 bg-amber-400 hover:bg-amber-700 text-white font-bold py-3 px-4 rounded"
                  >
                    แก้ไข
                  </Link>
                  <button
                    onClick={() => handleDelete(task)}
                    className="bg-red-400 hover:bg-red-700 text-white font-bold py-3 px-4 rounded cursor-pointer"
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center mt-10">
        <Link
          href="/"
          className="mt-7 bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded cursor-pointer"
        >
          Go Home Page
        </Link>
      </div>
    </div>
  );
}
