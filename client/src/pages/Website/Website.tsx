import { Tabs } from "antd";
import {
  GlobalOutlined,
  AppstoreOutlined,
  TeamOutlined,
  PictureOutlined,
  StarOutlined,
  InboxOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import PageHeader from "../../components/PageHeader";
import WebsiteSettingsTab from "./WebsiteSettingsTab";
import ProgramsTab from "./ProgramsTab";
import TrainersTab from "./TrainersTab";
import GalleryTab from "./GalleryTab";
import TestimonialsTab from "./TestimonialsTab";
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
      key: "programs",
      label: "Programs",
      icon: <AppstoreOutlined />,
      children: <ProgramsTab />,
    },
    {
      key: "trainers",
      label: "Trainers",
      icon: <TeamOutlined />,
      children: <TrainersTab />,
    },
    {
      key: "gallery",
      label: "Gallery",
      icon: <PictureOutlined />,
      children: <GalleryTab />,
    },
    {
      key: "testimonials",
      label: "Testimonials",
      icon: <StarOutlined />,
      children: <TestimonialsTab />,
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
        subtitle="Manage the banners, content, programs, trainers and inquiries of the customer-facing website"
        icon={<GlobalOutlined />}
      />
      <div className="panel" style={{ padding: "8px 20px 20px" }}>
        <Tabs items={items} destroyOnHidden />
      </div>
    </div>
  );
}
