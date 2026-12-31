import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Row,
  Skeleton,
  Space,
  message,
} from "antd";
import { DeleteOutlined, PlusOutlined, SaveOutlined } from "@ant-design/icons";
import { websiteAPI } from "../../api/api";
import ImageUrlInput from "../../components/ImageUrlInput";
import type { SiteSettings } from "../../types";

const sectionTitle = (text: string) => (
  <div
    style={{
      fontSize: 14,
      fontWeight: 700,
      color: "#0f172a",
      marginBottom: 14,
    }}
  >
    {text}
  </div>
);

export default function WebsiteSettingsTab() {
  const [form] = Form.useForm<SiteSettings>();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ["website", "settings"],
    queryFn: async () => {
      const res = await websiteAPI.getSettings();
      return res.data;
    },
  });

  useEffect(() => {
    if (settings) {
      form.setFieldsValue(settings);
    }
  }, [settings, form]);

  const saveMutation = useMutation({
    mutationFn: (values: Partial<SiteSettings>) =>
      websiteAPI.updateSettings(values),
    onSuccess: (res) => {
      queryClient.setQueryData(["website", "settings"], res.data);
      queryClient.invalidateQueries({ queryKey: ["website", "settings"] });
      message.success("Website settings saved");
    },
    onError: (error: any) => {
      message.error(
        error?.response?.data?.error || "Failed to save website settings",
      );
    },
  });

  const handleFinish = (values: SiteSettings) => {
    saveMutation.mutate(values);
  };

  if (isLoading) {
    return (
      <Card>
        <Skeleton active paragraph={{ rows: 10 }} />
      </Card>
    );
  }

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>Website Settings</div>
          <div className="muted">
            Content and branding configuration for the public website
          </div>
        </div>
        <Button
          type="primary"
          htmlType="submit"
          icon={<SaveOutlined />}
          loading={saveMutation.isPending}
        >
          Save Changes
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        {sectionTitle("Branding & SEO")}
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="gymName"
              label="Gym Name"
              rules={[{ required: true, message: "Please enter gym name" }]}
            >
              <Input placeholder="e.g. IRONPULSE" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="favicon" label="Favicon">
              <ImageUrlInput placeholder="Favicon image URL or upload" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="logo" label="Logo">
              <ImageUrlInput placeholder="Logo image URL or upload" />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item name={["brandColors", "primary"]} label="Accent Color">
              <Input placeholder="#C6FF00" />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item
              name={["brandColors", "background"]}
              label="Background Color"
            >
              <Input placeholder="#101110" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name={["seo", "title"]} label="SEO Title">
              <Input placeholder="Page title for search engines" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["seo", "keywords"]} label="SEO Keywords">
              <Input placeholder="gym, fitness, training" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["seo", "description"]} label="SEO Description">
              <Input.TextArea rows={2} placeholder="Short description for search results" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["seo", "ogImage"]} label="Social Share Image (OG)">
              <ImageUrlInput placeholder="Open Graph image URL or upload" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        {sectionTitle("Contact & Social")}
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name={["contact", "phone"]} label="Phone">
              <Input placeholder="+977 ..." />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name={["contact", "email"]} label="Email">
              <Input placeholder="hello@gym.com" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name={["contact", "address"]} label="Address">
              <Input placeholder="Street, City" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name={["contact", "mapEmbedUrl"]} label="Map Embed URL (optional)">
              <Input placeholder="https://www.google.com/maps/embed?..." />
            </Form.Item>
          </Col>
        </Row>

        <Divider titlePlacement="start" plain style={{ marginTop: 4 }}>
          Opening Hours
        </Divider>
        <Form.List name="openingHours">
          {(fields, { add, remove }) => (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {fields.map((field) => (
                <Space key={field.key} align="start" style={{ width: "100%" }}>
                  <Form.Item
                    name={[field.name, "days"]}
                    style={{ marginBottom: 0, flex: 1, minWidth: 180 }}
                  >
                    <Input placeholder="e.g. Monday â€“ Friday" />
                  </Form.Item>
                  <Form.Item
                    name={[field.name, "hours"]}
                    style={{ marginBottom: 0, flex: 1, minWidth: 180 }}
                  >
                    <Input placeholder="e.g. 5:00 AM â€“ 10:00 PM" />
                  </Form.Item>
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => remove(field.name)}
                  />
                </Space>
              ))}
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={() => add({ days: "", hours: "" })}
                style={{ width: 200 }}
              >
                Add Hours
              </Button>
            </div>
          )}
        </Form.List>

        <Divider titlePlacement="start" plain>
          Social Links
        </Divider>
        <Row gutter={16}>
          {(
            [
              ["facebook", "Facebook"],
              ["instagram", "Instagram"],
              ["twitter", "Twitter / X"],
              ["youtube", "YouTube"],
              ["linkedin", "LinkedIn"],
              ["tiktok", "TikTok"],
            ] as const
          ).map(([key, label]) => (
            <Col xs={24} md={8} key={key}>
              <Form.Item name={["socialLinks", key]} label={label}>
                <Input placeholder="https://..." />
              </Form.Item>
            </Col>
          ))}
        </Row>

        <Divider titlePlacement="start" plain>
          Footer
        </Divider>
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name={["footer", "description"]} label="Footer Description">
              <Input.TextArea rows={3} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["footer", "copyright"]} label="Copyright Text">
              <Input.TextArea
                rows={3}
                placeholder="Leave blank to generate automatically"
              />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        {sectionTitle("Hero Banner")}
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name={["banner", "eyebrow"]} label="Eyebrow Text">
              <Input placeholder="Premium Fitness Club" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["banner", "heading"]} label="Heading">
              <Input placeholder="TRAIN HARD. LIVE STRONG." />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["banner", "subtitle"]} label="Subtitle">
              <Input placeholder="Your strongest self starts here." />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name={["banner", "description"]} label="Description">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["banner", "primaryCtaText"]} label="Primary CTA Text">
              <Input placeholder="Join Now" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["banner", "primaryCtaUrl"]} label="Primary CTA URL">
              <Input placeholder="/membership" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["banner", "secondaryCtaText"]} label="Secondary CTA Text">
              <Input placeholder="Contact Us" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["banner", "secondaryCtaUrl"]} label="Secondary CTA URL">
              <Input placeholder="/contact" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name={["banner", "image"]} label="Background Image">
              <ImageUrlInput placeholder="Hero background image URL or upload" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <div style={{ display: "flex", justifyContent: "flex-end", paddingBottom: 8 }}>
        <Button
          type="primary"
          htmlType="submit"
          icon={<SaveOutlined />}
          loading={saveMutation.isPending}
          size="large"
        >
          Save Changes
        </Button>
      </div>
    </Form>
  );
}
