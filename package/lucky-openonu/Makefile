include $(TOPDIR)/rules.mk

# 版本规则：从 1.0 起，后续每次功能修改版本号 +0.1（1.1、1.2...）
PKG_NAME:=lucky-openonu
PKG_VERSION:=1.3
PKG_RELEASE:=1
PKG_LICENSE:=MIT
PKG_LICENSE_FILES:=LICENSE
PKG_SOURCE:=$(PKG_NAME)-$(PKG_VERSION).tar.gz
PKG_SOURCE_URL:=file://$(TOPDIR)/package/lucky-openonu
PKG_SOURCE_SUBDIR:=$(PKG_NAME)-$(PKG_VERSION)
PKG_HASH:=290a8f6a7d639d450cd49666b980839b5905404af78fda8506e765ad939ad8de
PKG_BUILD_DIR:=$(BUILD_DIR)/$(PKG_SOURCE_SUBDIR)
PKG_BUILD_DEPENDS:=golang/host

GO_PKG:=github.com/gdy666/lucky
GO_PKG_BUILD_PKG:=github.com/gdy666/lucky/cmd/lucky-ddns
GO_PKG_LDFLAGS_X:=main.version=$(PKG_VERSION)-openonu main.commit=source-archive main.buildDate=unknown

include $(INCLUDE_DIR)/package.mk
include $(TOPDIR)/feeds/packages/lang/golang/golang-package.mk

define Package/lucky-openonu
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=IP Addresses and Names
  TITLE:=Lucky DDNS only (headless) for OpenONU
  URL:=https://github.com/gdy666/lucky
  DEPENDS:=$(GO_ARCH_DEPENDS)
endef

define Package/lucky-openonu/description
 Headless DDNS-only daemon based on Lucky public source. It does not start
 the Lucky Web admin server, reverse proxy server, or port-forward listeners.
endef

define Package/lucky-openonu/install
	$(INSTALL_DIR) $(1)/usr/bin $(1)/etc/init.d $(1)/etc/lucky-openonu
	$(INSTALL_BIN) $(GO_PKG_BUILD_BIN_DIR)/lucky-ddns $(1)/usr/bin/lucky-openonu
	$(INSTALL_BIN) $(TOPDIR)/package/lucky-openonu/files/lucky-openonu.init $(1)/etc/init.d/lucky-openonu
	$(INSTALL_DATA) $(TOPDIR)/package/lucky-openonu/files/config.example.json $(1)/etc/lucky-openonu/config.example.json
endef

define Package/lucky-openonu/postinst
#!/bin/sh
if [ -z "$${IPKG_INSTROOT}" ]; then
    /etc/init.d/lucky-openonu enable
    /etc/init.d/lucky-openonu restart
fi
exit 0
endef

define Package/lucky-openonu/prerm
#!/bin/sh
if [ -z "$${IPKG_INSTROOT}" ]; then
    /etc/init.d/lucky-openonu stop
    /etc/init.d/lucky-openonu disable
fi
exit 0
endef

$(eval $(call GoBinPackage,lucky-openonu))
$(eval $(call BuildPackage,lucky-openonu))
