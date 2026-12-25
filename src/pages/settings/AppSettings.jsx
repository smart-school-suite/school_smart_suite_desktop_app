import { ChevronRight, Info } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Drawer } from "../../components/drawer/Drawer";
import { NotFoundError } from "../../components/errors/Error";
import Switch from "../../components/FormComponents/InputComponents/Switch";
import CustomModal from "../../components/Modals/Modal";
import { SettingsDivider } from "../../components/Settings/SettingsSection";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetSchoolBranchSetting } from "../../hooks/schoolBranchSetting/useGetSchoolBranchSetting";
import { useUpdateSetting } from "../../hooks/schoolBranchSetting/useUpdateSetting";
import { isLastElement } from "../../utils/functions";
import { settingMap } from "../../utils/maps/setting/settingMap";
import { MODAL_SIZE } from "@/constants/ui";
import { translateServer } from "../../i18n/serverText";
import { tr } from "../../i18n/T";

function AppSettings() {
  const {
    data: schoolBranchSetting,
    isLoading,
    error,
  } = useGetSchoolBranchSetting();

  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency ?? "",
  );

  const { mutate: updateSetting, isPending } = useUpdateSetting();

  const handleUpdateSetting = (payload) => {
    updateSetting({ payload });
  };

  const [showModal, setShowModal] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);

  const [modalConfig, setModalConfig] = useState({
    component: null,
    size: MODAL_SIZE.MD,
    closeOnOutsideClick: true,
    closeOnEscape: true,
    payload: null,
  });

  const [drawerConfig, setDrawerConfig] = useState({
    component: null,
    placement: "right",
    title: "",
    closeOnOutsideClick: true,
    showHeader: true,
    payload: null,
  });

  // Modal handlers
  const handleCloseModal = () => {
    setShowModal(false);
    setModalConfig((prev) => ({ ...prev, component: null, payload: null }));
  };

  const handleShowModal = (Component, options = {}) => {
    const {
      size = MODAL_SIZE.MD,
      closeOnOutsideClick = true,
      closeOnEscape = true,
      payload = null,
    } = options;

    setModalConfig({
      component: Component,
      size,
      closeOnOutsideClick,
      closeOnEscape,
      payload,
    });
    setShowModal(true);
  };

  const handleCloseDrawer = () => {
    setShowDrawer(false);
    setDrawerConfig((prev) => ({ ...prev, component: null, payload: null }));
  };

  const handleShowDrawer = (Component, options = {}) => {
    const {
      title = "",
      placement = "right",
      closeOnOutsideClick = true,
      showHeader = true,
      payload = null,
    } = options;

    setDrawerConfig({
      component: Component,
      title,
      placement,
      closeOnOutsideClick,
      showHeader,
      payload,
    });
    setShowDrawer(true);
  };

  // Safely extract components for rendering in JSX
  const DrawerComponent = drawerConfig.component;
  const ModalComponent = modalConfig.component;

  return (
    <>
      <main className="position-relative h-100 overflow-y-auto overflow-x-hidden scrollbar-xs d-flex flex-column gap-3 pe-1 pb-3 font-size-sm">
        {isLoading ? (
          [...Array(6)].map((_, index) => (
            <div className="d-flex flex-column gap-1" key={index}>
              <RectangleSkeleton width="20%" height="1dvh" />
              <RectangleSkeleton width="100%" height="20dvh" />
            </div>
          ))
        ) : error ? (
          <NotFoundError
            title={
              translateServer(error?.response?.data?.errors?.title) || tr("Error loading settings")
            }
            description={
              translateServer(error?.response?.data?.errors?.description) ||
              error?.message ||
              tr("Something went wrong while fetching school branch settings.")
            }
          />
        ) : (
          schoolBranchSetting?.data?.map((category) => (
            <div
              key={category.category_id}
              className="d-flex flex-column gap-1 font-size-sm"
            >
              <span className="fw-semibold">{translateServer(category.category_name)}</span>
              <div className="bg-white card border w-100 d-flex flex-column rounded-4 gap-2 p-3 font-size-sm">
                {orderSettings(category?.setting).map((setting, index, ordered) => {
                  const resolvedMap = resolveSetting(setting.key);
                  const disabledReason = resolveDisabledReason(
                    resolvedMap,
                    category.setting,
                  );
                  const isDisabled = Boolean(disabledReason);
                  const isClickable =
                    setting.data_type !== "boolean" && !isDisabled;
                  const handler =
                    resolvedMap?.editor === "modal"
                      ? handleShowModal
                      : resolvedMap?.editor === "drawer"
                        ? handleShowDrawer
                        : null;

                  const Component = resolvedMap?.component;
                  const config = resolveConfig(resolvedMap?.editor);
                  const unit = resolvedMap?.unit;
                  return (
                    <div
                      key={setting.id}
                      className={`d-flex flex-column gap-2 ${
                        isClickable ? "cursor-pointer" : ""
                      } ${isDisabled ? "cursor-not-allowed" : ""}`}
                      aria-disabled={isDisabled}
                      onClick={() => {
                        if (!isDisabled && handler && Component) {
                          handler(Component, {
                            ...config,
                            payload: {
                              ...setting,
                              updateHandler: updateSetting,
                              isPending: isPending,
                            },
                          });
                        }
                      }}
                    >
                      <div
                        className={`d-flex flex-row align-items-center justify-content-between ${
                          isDisabled ? "opacity-50" : ""
                        }`}
                      >
                        <div className="d-flex flex-column gap-1">
                          <span className="fw-medium font-size-sm">
                            {translateServer(setting.name)}
                          </span>
                          {setting.data_type === "boolean" ||
                          setting.data_type === "json" ? (
                            <span className="w-75 font-size-sm text-iron-400">
                              {translateServer(setting.description)}
                            </span>
                          ) : (
                            <span className="w-75 font-size-sm text-iron-400">
                              {resolvedMap?.formatValue
                                ? resolvedMap.formatValue(setting.value)
                                : `${setting.value} ${unit ? ` ${currency ?? ""}` : ""}`}
                            </span>
                          )}
                        </div>
                        <div
                          className="pe-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {setting.data_type === "boolean" ? (
                            <Switch
                              checked={setting.value}
                              onChange={() => {
                                handleUpdateSetting({
                                  setting_id: setting?.id,
                                  value: !setting?.value,
                                });
                              }}
                              disabled={isPending || isDisabled}
                            />
                          ) : (
                            <ChevronRight size={16} />
                          )}
                        </div>
                      </div>
                      {isDisabled && (
                        <div className="d-flex flex-row gap-1 align-items-center text-iron-500 font-size-xs">
                          <Info size={12} />
                          <span>{translateServer(disabledReason)}</span>
                        </div>
                      )}
                      {!isLastElement(index, ordered) && (
                        <div className="pe-3 ps-2">
                          <SettingsDivider inset="0.25rem 0" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </main>

      <Drawer
        isOpen={showDrawer}
        onClose={handleCloseDrawer}
        placement={drawerConfig.placement}
        title={drawerConfig.title}
        closeOnOutsideClick={drawerConfig.closeOnOutsideClick}
        showHeader={drawerConfig.showHeader}
      >
        {DrawerComponent && (
          <DrawerComponent
            handleClose={handleCloseDrawer}
            drawerData={drawerConfig.payload}
          />
        )}
      </Drawer>

      <CustomModal
        show={showModal}
        handleClose={handleCloseModal}
        size={modalConfig.size}
        closeOnOutsideClick={modalConfig.closeOnOutsideClick}
        closeOnEscape={modalConfig.closeOnEscape}
        centered
      >
        {ModalComponent && (
          <ModalComponent
            rowData={modalConfig.payload}
            handleClose={handleCloseModal}
          />
        )}
      </CustomModal>
    </>
  );
}

export default AppSettings;

function resolveSetting(key) {
  return settingMap?.[key];
}

function resolveConfig(editor) {
  const modalConfig = {
    size: MODAL_SIZE.MD,
    closeOnOutsideClick: true,
    closeOnEscape: true,
  };
  const drawerConfig = {
    closeOnOutsideClick: true,
    showHeader: false,
  };
  return editor === "modal" ? modalConfig : drawerConfig;
}

// A setting can depend on others in its category (see the setting maps):
// returns why it is disabled right now, or null when it can be changed.
function resolveDisabledReason(resolvedMap, settings = []) {
  if (!resolvedMap?.disabledReason) return null;
  const valueByKey = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  return resolvedMap.disabledReason(valueByKey);
}

// Settings whose map entries give an `order` are shown first, in that order;
// the rest follow in the order the API returns.
function orderSettings(settings = []) {
  const rank = (setting) => resolveSetting(setting.key)?.order ?? Number.MAX_SAFE_INTEGER;
  return [...settings].sort((a, b) => rank(a) - rank(b));
}
