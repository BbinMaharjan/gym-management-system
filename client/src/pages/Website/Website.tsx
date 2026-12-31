import { Tabs } from "antd";
import {
  GlobalOutlined,
  InboxOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import PageHeader from "../../components/PageHeader";
import WebsiteSettingsTab from "./WebsiteSettingsTab";
import InquiriesTab from "./InquiriesTab";

export default function Website() {
  const items = [
    {
      key: "settings",
      label: "Settings",
      icon: <SettingOutlined />,
      children: <WebsiteSettingsTab />,
    },
    {
      key: "inquiries",
      label: "Inquiries",
      icon: <InboxOutlined />,
      children: <InquiriesTab />,
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Website Content"
        subtitle="Manage the website settings and inquiries of the customer-facing website"
        icon={<GlobalOutlined />}
      />
      <div className="panel" style={{ padding: "8px 20px 20px" }}>
        <Tabs items={items} destroyOnHidden />
      </div>
    </div>
  );
}
