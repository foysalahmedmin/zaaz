"use client";

import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import useSetting from "@/hooks/states/useSetting";
import { Settings as SettingsIcon } from "lucide-react";
import { useState } from "react";
import { SettingOption } from "./Options";

type SettingName = "theme" | "direction" | "sidebar";

const Settings = () => {
  const { setting } = useSetting();
  const [isOpen, setIsOpen] = useState(false);
  const settingOptions: SettingName[] = ["theme", "direction", "sidebar"];

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        shape="icon"
        size="none"
        variant="none"
        aria-label="Settings"
        title="Settings"
      >
        <SettingsIcon className="size-6" />
      </Button>

      <Drawer isOpen={isOpen} setIsOpen={setIsOpen} asPortal side="right">
        <Drawer.Backdrop />
        <Drawer.Content
          className="flex h-screen w-80 max-w-[90vw] flex-col"
          side={setting.direction == "rtl" ? "left" : "right"}
        >
          <Drawer.Header className="h-16 border-b">
            <Drawer.Title>Settings</Drawer.Title>
            <Drawer.Close className="size-8 rounded-full" />
          </Drawer.Header>

          <Drawer.Body className="flex-1 overflow-y-auto">
            <div className="space-y-4">
              {settingOptions.map((option) => (
                <SettingOption key={option} name={option} />
              ))}
            </div>
          </Drawer.Body>
        </Drawer.Content>
      </Drawer>
    </>
  );
};

export default Settings;
