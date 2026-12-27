include $(TOPDIR)/rules.mk

LUCI_TITLE:=LuCI support for Lucky DDNS (OpenONU)
LUCI_DEPENDS:=+lucky-openonu +rpcd-mod-ucode
LUCI_PKGARCH:=all
# 版本规则：从 1.0 起，后续每次功能修改版本号 +0.1（1.1、1.2...）
PKG_VERSION:=1.3
PKG_RELEASE:=1

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
