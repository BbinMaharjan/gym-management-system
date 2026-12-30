import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import { DeleteOutlined, EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { websiteAPI } from "../../api/api";
import type { Inquiry } from "../../types";

export default function InquiriesTab() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [selected, setSelected] = useState<Inquiry | null>(null);

  const { data: inquiries = [], isLoading } = useQuery({
    queryKey: ["website", "inquiries"],
    queryFn: async () => (await websiteAPI.getInquiries()).data,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "new" | "handled" }) =>
      websiteAPI.updateInquiry(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "inquiries"] });
      message.success("Inquiry updated");
    },
    onError: () => message.error("Failed to update inquiry"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteAPI.deleteInquiry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "inquiries"] });
      setSelected(null);
      message.success("Inquiry deleted");
    },
    onError: () => message.error("Failed to delete inquiry"),
  });

  const filtered = statusFilter
    ? inquiries.filter((i) => i.status === statusFilter)
    : inquiries;

  const columns = [
    {
      title: "Type",
      dataIndex: "type",
      width: 120,
      render: (t: Inquiry["type"]) => (
        <Tag color={t === "membership" ? "blue" : "purple"}>
          {t === "membership" ? "Membership" : "Contact"}
        </Tag>
      ),
    },
    {
      title: "From",
      key: "from",
      render: (_: unknown, r: Inquiry) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.name}</div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            {r.email} · {r.phone}
          </div>
        </div>
      ),
    },
    {
      title: "Interest",
      key: "interest",
      render: (_: unknown, r: Inquiry) =>
        r.type === "membership" && r.plan
          ? r.plan.name
          : r.subject || "—",
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      width: 150,
      render: (d: string) => new Date(d).toLocaleString(),
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 100,
      render: (s: Inquiry["status"]) => (
        <Tag color={s === "new" ? "orange" : "green"}>
          {s === "new" ? "New" : "Handled"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 150,
      render: (_: unknown, r: Inquiry) => (
        <Space size={2}>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => setSelected(r)}
          />
          <Button
            size="small"
            onClick={() =>
              statusMutation.mutate({
                id: r._id,
                status: r.status === "new" ? "handled" : "new",
              })
            }
          >
            {r.status === "new" ? "Mark handled" : "Reopen"}
          </Button>
          <Popconfirm
            title="Delete this inquiry?"
            onConfirm={() => deleteMutation.mutate(r._id)}
            okText="Delete"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div className="toolbar" style={{ marginBottom: 16 }}>
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ width: 180 }}
          options={[
            { value: "", label: "All inquiries" },
            { value: "new", label: "New" },
            { value: "handled", label: "Handled" },
          ]}
        />
        <Button
          icon={<ReloadOutlined />}
          onClick={() =>
            queryClient.invalidateQueries({ queryKey: ["website", "inquiries"] })
          }
        >
          Refresh
        </Button>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 900 }}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title={selected ? `Inquiry from ${selected.name}` : "Inquiry"}
        open={Boolean(selected)}
        onCancel={() => setSelected(null)}
        footer={null}
        width={600}
        centered
      >
        {selected && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <div className="field-label">Type</div>
              <div>
                {selected.type === "membership"
                  ? "Membership inquiry"
                  : "General contact"}
              </div>
            </div>
            <div>
              <div className="field-label">Contact</div>
              <div>
                {selected.email} · {selected.phone}
              </div>
            </div>
            {selected.type === "membership" && selected.plan && (
              <div>
                <div className="field-label">Interested Plan</div>
                <div>
                  {selected.plan.name} — Rs.{" "}
                  {selected.plan.price.toLocaleString()} /{" "}
                  {selected.plan.durationInDays} days
                </div>
              </div>
            )}
            {selected.type === "contact" && selected.subject && (
              <div>
                <div className="field-label">Subject</div>
                <div>{selected.subject}</div>
              </div>
            )}
            <div>
              <div className="field-label">Message</div>
              <div style={{ whiteSpace: "pre-wrap" }}>{selected.message}</div>
            </div>
            <div>
              <div className="field-label">Received</div>
              <div>{new Date(selected.createdAt).toLocaleString()}</div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
