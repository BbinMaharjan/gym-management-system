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
  Select,
  Skeleton,
  Space,
  Switch,
  message,
} from "antd";
import { DeleteOutlined, PlusOutlined, SaveOutlined } from "@ant-design/icons";
import { websiteAPI } from "../../api/api";
import ImageUrlInput from "../../components/ImageUrlInput";
import type { SiteSettings } from "../../types";

const ICON_OPTIONS = [
  "dumbbell",
  "users",
  "shield",
  "target",
  "heart",
  "clock",
  "award",
  "sparkles",
].map((value) => ({ value, label: value }));

const SECTION_OPTIONS: Array<{
  name: keyof SiteSettings["sections"];
  label: string;
}> = [
  { name: "about", label: "About" },
  { name: "programs", label: "Programs" },
  { name: "membership", label: "Membership" },
  { name: "trainers", label: "Trainers" },
  { name: "whyChooseUs", label: "Why Choose Us" },
  { name: "gallery", label: "Gallery" },
  { name: "testimonials", label: "Testimonials" },
  { name: "finalCta", label: "Final CTA" },
];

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
            Content, branding and homepage configuration for the public website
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
                    <Input placeholder="e.g. Monday – Friday" />
                  </Form.Item>
                  <Form.Item
                    name={[field.name, "hours"]}
                    style={{ marginBottom: 0, flex: 1, minWidth: 180 }}
                  >
                    <Input placeholder="e.g. 5:00 AM – 10:00 PM" />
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
        {sectionTitle("Homepage Section Visibility")}
        <Row gutter={[24, 12]}>
          {SECTION_OPTIONS.map((section) => (
            <Col xs={12} sm={8} md={6} key={section.name}>
              <Form.Item
                name={["sections", section.name]}
                label={section.label}
                valuePropName="checked"
                style={{ marginBottom: 0 }}
              >
                <Switch
                  checkedChildren="Visible"
                  unCheckedChildren="Hidden"
                />
              </Form.Item>
            </Col>
          ))}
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
              <Input placeholder="Explore Programs" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["banner", "secondaryCtaUrl"]} label="Secondary CTA URL">
              <Input placeholder="/programs" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name={["banner", "image"]} label="Background Image">
              <ImageUrlInput placeholder="Hero background image URL or upload" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        {sectionTitle("About Section")}
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name={["about", "eyebrow"]} label="Eyebrow">
              <Input placeholder="Who We Are" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["about", "heading"]} label="Heading">
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name={["about", "description"]} label="Description">
              <Input.TextArea rows={4} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["about", "mission"]} label="Mission">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["about", "vision"]} label="Vision">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["about", "image"]} label="Main Image">
              <ImageUrlInput placeholder="Main about image URL or upload" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["about", "secondaryImage"]} label="Secondary Image">
              <ImageUrlInput placeholder="Secondary about image URL or upload" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["about", "ctaText"]} label="CTA Text">
              <Input placeholder="Learn More About Us" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["about", "ctaUrl"]} label="CTA URL">
              <Input placeholder="/about" />
            </Form.Item>
          </Col>
        </Row>

        <Divider titlePlacement="start" plain>
          Gym Statistics
        </Divider>
        <Form.List name={["about", "stats"]}>
          {(fields, { add, remove }) => (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {fields.map((field) => (
                <Space key={field.key} align="start" style={{ width: "100%" }}>
                  <Form.Item
                    name={[field.name, "value"]}
                    style={{ marginBottom: 0, flex: 1, minWidth: 160 }}
                  >
                    <Input placeholder="e.g. 1200+" />
                  </Form.Item>
                  <Form.Item
                    name={[field.name, "label"]}
                    style={{ marginBottom: 0, flex: 2, minWidth: 220 }}
                  >
                    <Input placeholder="e.g. Active Members" />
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
                onClick={() => add({ value: "", label: "" })}
                style={{ width: 200 }}
              >
                Add Statistic
              </Button>
            </div>
          )}
        </Form.List>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        {sectionTitle("Why Choose Us")}
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name={["whyChooseUs", "heading"]} label="Heading">
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["whyChooseUs", "subtitle"]} label="Subtitle">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Form.List name={["whyChooseUs", "items"]}>
          {(fields, { add, remove }) => (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {fields.map((field) => (
                <div
                  key={field.key}
                  style={{
                    padding: 12,
                    border: "1px solid #eef2f7",
                    borderRadius: 10,
                    background: "#fbfcfe",
                  }}
                >
                  <Row gutter={12} align="top">
                    <Col xs={24} md={5}>
                      <Form.Item
                        name={[field.name, "icon"]}
                        label="Icon"
                        style={{ marginBottom: 0 }}
                      >
                        <Select options={ICON_OPTIONS} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={7}>
                      <Form.Item
                        name={[field.name, "title"]}
                        label="Title"
                        style={{ marginBottom: 0 }}
                      >
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={10}>
                      <Form.Item
                        name={[field.name, "description"]}
                        label="Description"
                        style={{ marginBottom: 0 }}
                      >
                        <Input.TextArea rows={2} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={2}>
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => remove(field.name)}
                        style={{ marginTop: 28 }}
                      />
                    </Col>
                  </Row>
                </div>
              ))}
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={() =>
                  add({ icon: "dumbbell", title: "", description: "" })
                }
                style={{ width: 220 }}
              >
                Add Highlight
              </Button>
            </div>
          )}
        </Form.List>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        {sectionTitle("Final CTA")}
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name={["finalCta", "heading"]} label="Heading">
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["finalCta", "backgroundImage"]} label="Background Image">
              <ImageUrlInput placeholder="Background image URL or upload" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name={["finalCta", "description"]} label="Description">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["finalCta", "primaryCtaText"]} label="Primary CTA Text">
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["finalCta", "primaryCtaUrl"]} label="Primary CTA URL">
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["finalCta", "secondaryCtaText"]} label="Secondary CTA Text">
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name={["finalCta", "secondaryCtaUrl"]} label="Secondary CTA URL">
              <Input />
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
