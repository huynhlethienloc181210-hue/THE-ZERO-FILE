(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const type = params.get('type') === 'epilogue' ? 'epilogue' : 'prologue';
  const caseId = params.get('case') || 'case_001';
  const $ = id => document.getElementById(id);
  let index = 0;
  let language = localStorage.getItem('zeroFile.language') === 'en' ? 'en' : 'vi';
  let caseRecord = null;

  // Each completed case leaves a distinct lead and a concrete next objective.
  // The wording stays within the evidence limits recorded by each case.
  const caseFollowUps = {
    case_001: {
      vi: {
        leadTitle: 'KHOẢNG TRỐNG KHÔNG PHẢI LÀ CÂU TRẢ LỜI',
        leadText: 'Việc điều chỉnh camera đã được làm rõ, nhưng hồ sơ AR-017 vẫn chưa cho biết Nguyễn Minh An rời khỏi kho lưu trữ bằng cách nào. Một tập tài liệu dự án khác vừa được báo cáo thất lạc; danh sách bàn giao của nó có thể mở ra một hướng kiểm tra mới.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 002',
        objectiveText: 'Dựng lại đường đi của tập tài liệu dự án. Đối chiếu biên bản họp, danh sách bàn giao và nhật ký tủ lưu trữ tạm; xác định điều gì đã được bàn giao, điều gì chỉ được ghi nhận trên giấy.'
      },
      en: {
        leadTitle: 'A GAP IS NOT AN ANSWER',
        leadText: 'The camera adjustment has been explained, but AR-017 still does not establish how Nguyen Minh An left the archive. Another project file has now been reported missing; its handover records may offer a new direction to examine.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 002',
        objectiveText: 'Reconstruct the project file’s chain of custody. Compare the meeting minutes, handover register, and temporary-cabinet log to separate completed transfers from entries that exist only on paper.'
      }
    },
    case_002: {
      vi: {
        leadTitle: 'MỘT CUỘC GỌI Ở CUỐI DÒNG',
        leadText: 'Tập tài liệu đã được chuyển vào khu lưu trữ tạm, nhưng động cơ chiếm đoạt hay phát tán chưa được chứng minh. Trong hồ sơ liên quan đến AR-017, một bản trích xuất cuộc gọi lại có số máy và thời lượng không khớp dữ liệu tổng đài gốc.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 003',
        objectiveText: 'Khôi phục tuyến gọi từ nhật ký tổng đài gốc, bảng chuyển tiếp và lịch trực. Không suy đoán nội dung cuộc gọi nếu bản ghi không lưu lại nội dung đó.'
      },
      en: {
        leadTitle: 'A CALL AT THE END OF THE RECORD',
        leadText: 'The project file was moved to temporary storage, but an intent to steal or distribute it has not been established. In a record connected to AR-017, an exported call entry shows an extension and duration that do not match the original PBX data.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 003',
        objectiveText: 'Reconstruct the call route using the original PBX log, forwarding table, and duty roster. Do not infer the conversation’s contents when no recording preserves them.'
      }
    },
    case_003: {
      vi: {
        leadTitle: 'MỘT MÃ TẦNG BỊ GẠCH KHỎI SƠ ĐỒ',
        leadText: 'Sai lệch nằm ở mẫu xuất báo cáo, không phải nhật ký tổng đài gốc. Khi đối chiếu các hồ sơ cũ, một mã khu vực F17 xuất hiện trong phiếu bàn giao dù tầng tương ứng không còn trên sơ đồ nhân viên.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 004',
        objectiveText: 'Đối chiếu sơ đồ qua các phiên bản, nhật ký bảo trì và dữ liệu thẻ. Xác định ai thay đổi nhãn khu vực, đồng thời không mặc định rằng Nguyễn Minh An từng có mặt tại đó.'
      },
      en: {
        leadTitle: 'A FLOOR CODE REMOVED FROM THE PLAN',
        leadText: 'The discrepancy came from the report-export template, not the original PBX log. In older records, location code F17 appears on a handover form even though the corresponding floor is absent from the staff map.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 004',
        objectiveText: 'Compare map versions, maintenance records, and access-card data. Establish who changed the location label without assuming Nguyen Minh An was ever there.'
      }
    },
    case_004: {
      vi: {
        leadTitle: 'BỨC THƯ KHÔNG CÓ DẤU BƯU CHÍNH',
        leadText: 'Mã F17 đã được làm rõ, nhưng sự tồn tại của khu vực không chứng minh An từng vào đó. Một phong bì không có dấu bưu chính vừa được tìm thấy trong ngăn hồ sơ AR-017; nội dung nhắc đến một “bản thứ hai”.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 005',
        objectiveText: 'Lần theo khay thư, nhật ký mở ngăn và thời điểm phong bì xuất hiện. Xác định người đặt thư, nhưng tách biệt việc chuyển thư với danh tính người viết.'
      },
      en: {
        leadTitle: 'A LETTER WITH NO POSTMARK',
        leadText: 'F17 has been accounted for, but the location’s existence does not prove An entered it. An unpostmarked envelope has appeared in AR-017’s file drawer, referring to a “second copy.”',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 005',
        objectiveText: 'Trace the mail tray, drawer-access record, and the time the envelope appeared. Identify who placed it while keeping that separate from the identity of its author.'
      }
    },
    case_005: {
      vi: {
        leadTitle: 'MÃ L-09 TRONG PHÒNG THÍ NGHIỆM',
        leadText: 'Người đặt phong bì đã được xác định, nhưng chưa có chứng cứ cho thấy người đó viết nội dung bên trong. Mã L-09 trong thư dẫn đến một bộ dữ liệu thử nghiệm có phần hiển thị bị thiếu.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 006',
        objectiveText: 'So sánh bản gốc ngoại tuyến, lịch sử phiên bản và nhật ký thiết bị. Xác định phần dữ liệu nào bị lược khỏi bản xem trước và phần nào vẫn còn nguyên vẹn.'
      },
      en: {
        leadTitle: 'CODE L-09 IN THE LAB',
        leadText: 'The person who placed the envelope has been identified, but there is no evidence that they wrote its contents. Code L-09 points to an experiment dataset whose displayed record is incomplete.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 006',
        objectiveText: 'Compare the offline original, version history, and equipment log. Establish what was omitted from the preview and what remains intact.'
      }
    },
    case_006: {
      vi: {
        leadTitle: 'AI ĐÃ ĐỨNG GẦN CỔNG PHỤ?',
        leadText: 'Bản gốc thử nghiệm vẫn nguyên vẹn; sai lệch nằm ở bản xem trước bị rút gọn mà không ghi chú. Một loạt báo cáo bảo vệ lại nhắc đến cùng một người gần cổng phụ, nhưng hình ảnh không đủ rõ để nhận dạng.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 007',
        objectiveText: 'Tách các lần quan sát theo ngày và bối cảnh. Đối chiếu lịch giao hàng với báo cáo gốc để tìm xem bản ghi nào đã bị gộp hoặc sửa giờ.'
      },
      en: {
        leadTitle: 'WHO WAS NEAR THE SIDE GATE?',
        leadText: 'The original experiment data remains intact; the discrepancy came from a shortened preview with no note. Several security reports mention the same person near the side gate, but the footage is not clear enough to identify them.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 007',
        objectiveText: 'Separate observations by date and context. Compare delivery schedules with the original reports to determine which entries were merged or time-adjusted.'
      }
    },
    case_007: {
      vi: {
        leadTitle: 'CHIẾC CHÌA KHÓA KHÔNG CÓ TRONG SỔ',
        leadText: 'Hai lần quan sát khác nhau đã bị gộp thành một báo cáo. Trong sổ kho phụ, danh mục ghi một chìa chính, nhưng kiểm kê cũ cho thấy từng tồn tại một chìa K-02 chưa được khai báo.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 008',
        objectiveText: 'Đối chiếu hóa đơn phôi chìa, máy cắt và sổ cấp phát. Tìm người tạo chìa K-02, nhưng không suy rộng thành kết luận về mọi lần chiếc chìa được sử dụng.'
      },
      en: {
        leadTitle: 'THE KEY MISSING FROM THE REGISTER',
        leadText: 'Two separate observations had been merged into one report. The auxiliary archive register lists one primary key, but an older inventory refers to an undeclared K-02 key.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 008',
        objectiveText: 'Compare key-blank invoices, cutting-machine records, and the issue register. Identify who made K-02 without extending that finding to every later use of the key.'
      }
    },
    case_008: {
      vi: {
        leadTitle: 'Z-02 KHÔNG PHẢI MỘT MẬT MÃ',
        leadText: 'Nguồn gốc chiếc chìa thứ hai đã được xác định, nhưng người từng sử dụng nó trong mọi lần vẫn chưa rõ. Chìa K-02 mở được tủ thẻ mục lục cũ, nơi mã Z-02 được dùng như một quy tắc phân loại.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 009',
        objectiveText: 'Dùng dấu ghim, thứ tự thẻ giấy và bản số hóa để khôi phục trình tự ban đầu. Đừng biến một quy tắc lưu trữ thành mật mã nếu tài liệu không ủng hộ cách hiểu đó.'
      },
      en: {
        leadTitle: 'Z-02 IS NOT A CIPHER',
        leadText: 'The origin of the second key has been established, but every person who may have used it remains unknown. K-02 opens an old catalogue cabinet where Z-02 is used as an internal classification rule.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 009',
        objectiveText: 'Use pin marks, the order of the paper cards, and the digitized copy to restore the original sequence. Do not turn an archive classification rule into a cipher without evidence.'
      }
    },
    case_009: {
      vi: {
        leadTitle: 'LỊCH HẸN 00:15',
        leadText: 'Hai thẻ mục lục đã bị đảo thứ tự trước khi số hóa; bản giấy vẫn cho phép khôi phục trình tự. Mã Z-02 dẫn đến một lịch hẹn lúc 00:15 tại sảnh phụ, dù bản lịch công khai đã bị xóa.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 010',
        objectiveText: 'Đối chiếu bản đồng bộ, nhật ký cửa và dấu vết kiosk. Xác định nguồn tạo lịch hẹn, không mặc định tài khoản quản trị là nơi khởi tạo.'
      },
      en: {
        leadTitle: 'THE 00:15 APPOINTMENT',
        leadText: 'Two catalogue cards had been reordered before digitization, while the paper originals preserve their sequence. Z-02 leads to a 00:15 appointment at the side lobby, although the public calendar entry was deleted.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 010',
        objectiveText: 'Compare the synchronized copy, door log, and kiosk traces. Establish where the appointment was created instead of assuming it originated from an administrator account.'
      }
    },
    case_010: {
      vi: {
        leadTitle: 'MỘT ĐOẠN GHI ÂM KHÔNG LIỀN MẠCH',
        leadText: 'Lịch hẹn được tạo từ kiosk sảnh, không phải tài khoản quản trị. Sau đó, một đoạn âm thanh 18 giây được gửi đến như bằng chứng An từng xuất hiện ở sảnh, nhưng nguồn gốc của nó có dấu hiệu không liền mạch.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 011',
        objectiveText: 'Đối chiếu các tệp âm thanh nguồn, nhật ký biên tập và thông tin xuất bản. Xác định cách bản ghi được ghép, đồng thời không dùng nó để khẳng định An đã có mặt.'
      },
      en: {
        leadTitle: 'AN AUDIO CLIP THAT DOES NOT FLOW',
        leadText: 'The appointment was created at the lobby kiosk, not from an administrator account. Later, an 18-second audio clip was submitted as evidence that An appeared in the lobby, but its source shows signs of discontinuity.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 011',
        objectiveText: 'Compare the source audio files, editing log, and publication details. Establish how the clip was assembled without treating it as proof that An was present.'
      }
    },
    case_011: {
      vi: {
        leadTitle: 'MỘT CĂN PHÒNG BỊ LOẠI KHỎI BẢN VẼ',
        leadText: 'Đoạn ghi âm được ghép từ hai tệp kiểm tra hệ thống, không phải một cuộc trò chuyện đã được xác thực. Một mã phòng Z xuất hiện trong âm báo cửa và nhật ký điện, nhưng không còn trên bản vẽ cập nhật.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 012',
        objectiveText: 'So sánh bản vẽ cũ, lịch sử phê duyệt và nhật ký hạ tầng. Xác định vì sao mã phòng bị loại khỏi sơ đồ; không suy ra An từng ở đó nếu chưa có chứng cứ độc lập.'
      },
      en: {
        leadTitle: 'A ROOM REMOVED FROM THE FLOOR PLAN',
        leadText: 'The audio clip was assembled from two system-test files, not verified conversation. Room code Z appears in a door tone and power log, but no longer appears on the updated plan.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 012',
        objectiveText: 'Compare older plans, approval history, and infrastructure logs. Establish why the room code was removed without inferring that An was there absent independent evidence.'
      }
    },
    case_012: {
      vi: {
        leadTitle: 'MẠNG LƯỚI SAU BỨC TƯỜNG',
        leadText: 'Mã phòng Z bị loại khỏi bản vẽ theo một quyết định phê duyệt; điều đó xác nhận việc che khuất thông tin khu vực, không xác nhận An từng ở đó. Thiết bị trong khoang tường lưu một bản sao chỉ mục được đồng bộ từ nhiều bộ phận.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 013',
        objectiveText: 'Lập bản đồ quyền truy cập và lịch đồng bộ. Tìm tài khoản điều phối các bản sao, phân biệt người có quyền kỹ thuật với người biết mục đích của toàn hệ thống.'
      },
      en: {
        leadTitle: 'THE NETWORK BEHIND THE WALL',
        leadText: 'Room Z was removed from the plan through an approval decision; that confirms information about the area was concealed, not that An was there. A device in the wall cavity holds an index copy synchronized across departments.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 013',
        objectiveText: 'Map access permissions and synchronization schedules. Identify the account coordinating the copies, distinguishing technical access from knowledge of the system’s purpose.'
      }
    },
    case_013: {
      vi: {
        leadTitle: 'MƯỜI BA HỒ SƠ CÙNG HƯỚNG VỀ ZERO',
        leadText: 'Các bản sao chỉ mục được liên kết bằng lịch đồng bộ và mã dự án chung ZR-0. Dữ liệu xác định người điều phối lịch, nhưng không chứng minh mọi tài khoản tham gia đều biết mục đích cuối cùng.',
        objectiveTitle: 'MỤC TIÊU TIẾP THEO · CASE 014',
        objectiveText: 'Tổng hợp mười ba hồ sơ, kiểm tra chuỗi phê duyệt của dự án ZERO và xác định phạm vi trách nhiệm được chứng cứ hỗ trợ. Câu hỏi về vị trí hiện tại của Nguyễn Minh An vẫn cần được kiểm chứng riêng.'
      },
      en: {
        leadTitle: 'THIRTEEN FILES POINT TOWARD ZERO',
        leadText: 'The index copies are linked through synchronization schedules and shared project code ZR-0. The records identify the schedule coordinator, but do not prove that every participating account knew the system’s ultimate purpose.',
        objectiveTitle: 'NEXT OBJECTIVE · CASE 014',
        objectiveText: 'Consolidate the thirteen files, examine Project ZERO’s approval chain, and define the responsibility supported by evidence. Nguyen Minh An’s current whereabouts remain a separate question to verify.'
      }
    },
    case_014: {
      vi: {
        leadTitle: 'HỒ SƠ ZERO ĐÃ KHÉP, NHƯNG AN VẪN CHƯA ĐƯỢC TÌM THẤY',
        leadText: 'Hồ sơ cuối cùng xác định người phê duyệt và điều phối dự án ZERO. Tuy vậy, tài liệu không chứng minh người này trực tiếp gặp An hoặc biết An đang ở đâu. Không được xem việc giải mã hệ thống là đồng nghĩa với việc đã giải quyết xong vụ mất tích.',
        objectiveTitle: 'MỤC TIÊU CUỐI CÙNG',
        objectiveText: 'Bảo toàn các bản ghi gốc, lập danh sách những dữ kiện còn thiếu về hành trình của Nguyễn Minh An và tiếp tục xác minh bằng nguồn độc lập. Không điền khoảng trống bằng suy đoán chỉ để tạo ra một kết thúc trọn vẹn.'
      },
      en: {
        leadTitle: 'THE ZERO FILE IS CLOSED, BUT AN HAS NOT BEEN FOUND',
        leadText: 'The final file identifies the person who approved and coordinated Project ZERO. It does not prove that this person met An or knows where An is. Decoding the system is not the same as resolving the disappearance.',
        objectiveTitle: 'FINAL OBJECTIVE',
        objectiveText: 'Preserve the original records, list the remaining gaps in Nguyen Minh An’s movements, and continue verification through independent sources. Do not fill those gaps with assumptions just to create a complete ending.'
      }
    }
  };

  function localized(value, fallback = '') {
    if (value && typeof value === 'object') return value[language] || value.vi || value.en || fallback;
    return value || fallback;
  }

  function buildEpiloguePages() {
    const followUp = caseFollowUps[caseId]?.[language] || caseFollowUps.case_014[language];
    const solution = caseRecord?.solution || {};
    const explanation = localized(solution.explanation, language === 'vi' ? 'Kết quả đã được lưu trong hồ sơ.' : 'The findings have been saved to the case file.');
    const limitations = localized(solution.limitations, '');
    const caseTitle = localized(caseRecord?.title, caseId.toUpperCase());
    const number = caseRecord?.number || caseId.replace('case_', '');
    return [
      {
        eyebrow: `CASE CLOSED · ${String(number).padStart(3, '0')}`,
        title: language === 'vi' ? 'KẾT QUẢ ĐIỀU TRA ĐÃ ĐƯỢC GHI NHẬN' : 'INVESTIGATION FINDINGS RECORDED',
        text: [caseTitle, explanation, limitations].filter(Boolean).join('\n\n')
      },
      {
        eyebrow: language === 'vi' ? 'DẤU VẾT TIẾP THEO' : 'THE NEXT LEAD',
        title: followUp.leadTitle,
        text: followUp.leadText
      },
      {
        eyebrow: language === 'vi' ? 'HƯỚNG ĐIỀU TRA MỚI' : 'NEXT INVESTIGATION OBJECTIVE',
        title: followUp.objectiveTitle,
        text: followUp.objectiveText
      }
    ];
  }

  const stories = {
    vi: {
      kind: { prologue: 'PROLOGUE / DẪN NHẬP', epilogue: 'EPILOGUE / HẬU TRUYỆN' },
      skip: 'BỎ QUA ↗', prev: '← TRƯỚC', next: 'TIẾP TỤC →', start: 'BẮT ĐẦU ĐIỀU TRA →', back: 'TRỞ VỀ KHO HỒ SƠ →',
      prologue: [
        {eyebrow:'ASTER CITY · 23:47',title:'THÀNH PHỐ KHÔNG NGỦ',text:'Aster City luôn sáng đèn. Nhưng dưới những con phố yên tĩnh, có những bí mật chưa từng được ghi vào bất kỳ báo cáo nào.\n\nNgười ta nói sự thật sẽ tự tìm được đường lộ diện. Cục Hồ sơ Đặc biệt biết rằng điều đó không phải lúc nào cũng đúng.'},
        {eyebrow:'CỤC HỒ SƠ ĐẶC BIỆT',title:'NHỮNG HỒ SƠ SỐ 0',text:'Nhiều năm qua, những vụ việc bất thường được chuyển đến một kho lưu trữ riêng. Hồ sơ thiếu trang, dữ liệu bị thay đổi, lời khai không khớp.\n\nChúng có một điểm chung: ở cuối mỗi tập tài liệu đều xuất hiện cùng một ký hiệu — số 0.'},
        {eyebrow:'MẬT LỆNH · 001',title:'THE SILENT ARCHIVE',text:'Đêm nay, một nhân viên lưu trữ biến mất khỏi tòa nhà khóa kín. Camera ghi nhận một khoảng trống. Ba lời khai đưa ra ba mốc thời gian khác nhau.\n\nKhông có dấu hiệu đột nhập. Không có câu trả lời rõ ràng. Chỉ có một hồ sơ vừa được đặt lên bàn.'},
        {eyebrow:'HỒ SƠ ĐƯỢC BÀN GIAO',title:'ĐỪNG TIN VÀO ĐIỀU HIỂN NHIÊN',text:'Nhiệm vụ của bạn không phải là tìm người đáng ngờ nhất. Hãy kiểm tra tài liệu, đối chiếu chứng cứ, dựng lại dòng thời gian và phân biệt điều đã được chứng minh với điều chỉ là suy đoán.\n\nMỗi kết luận đều phải có căn cứ.'},
        {eyebrow:'YOUR INVESTIGATION BEGINS',title:'HỒ SƠ ĐANG CHỜ BẠN',text:'Hệ thống đã cấp quyền truy cập kho hồ sơ. Một vụ việc đang mở. Mười ba hồ sơ khác đang chờ được giải mã.\n\nHãy bắt đầu từ những gì bạn biết — và đừng bỏ qua những gì còn thiếu.'}
      ],

    },
    en: {
      kind: { prologue: 'PROLOGUE / INTRODUCTION', epilogue: 'EPILOGUE / AFTERMATH' },
      skip: 'SKIP ↗', prev: '← PREVIOUS', next: 'CONTINUE →', start: 'BEGIN INVESTIGATION →', back: 'RETURN TO CASE ARCHIVE →',
      prologue: [
        {eyebrow:'ASTER CITY · 23:47',title:'THE CITY THAT NEVER SLEEPS',text:'Aster City is always lit. Yet beneath its quiet streets lie secrets that have never appeared in any official report.\n\nPeople say the truth always finds a way to surface. The Special Records Bureau knows that is not always the case.'},
        {eyebrow:'SPECIAL RECORDS BUREAU',title:'THE ZERO FILES',text:'For years, unusual incidents have been transferred to a private archive. Missing pages, altered data, and statements that refuse to align.\n\nThey share one detail: at the end of every file, the same symbol appears — the number zero.'},
        {eyebrow:'CLASSIFIED ORDER · 001',title:'THE SILENT ARCHIVE',text:'Tonight, an archive employee vanishes from a locked building. The cameras reveal a gap. Three statements provide three different timelines.\n\nThere are no signs of forced entry and no clear answers. Only a case file placed on your desk.'},
        {eyebrow:'CASE ASSIGNED',title:'DO NOT TRUST THE OBVIOUS',text:'Your task is not to find the most suspicious person. Examine the documents, compare the evidence, rebuild the timeline, and separate what has been proven from what is merely assumed.\n\nEvery conclusion must have a basis.'},
        {eyebrow:'YOUR INVESTIGATION BEGINS',title:'A CASE IS WAITING',text:'The system has granted you access to the case archive. One investigation is open. Thirteen more files are waiting to be decoded.\n\nBegin with what you know — and do not overlook what is missing.'}
      ],

    }
  };

  function getCurrentPages() {
    return type === 'epilogue' ? buildEpiloguePages() : stories[language].prologue;
  }

  function renderResultCelebration() {
    document.querySelector('.zf-result-celebration')?.remove();
    if (type !== 'epilogue' || index !== 0) return;
    const layer = document.createElement('div');
    layer.className = 'zf-result-celebration';
    layer.setAttribute('aria-hidden', 'true');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      const palette = ['#c8a77a', '#e7dfd0', '#b83b43', '#d9b45f', '#8d9f8c'];
      for (let i = 0; i < 64; i++) {
        const piece = document.createElement('i');
        piece.className = 'zf-confetti-piece';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.setProperty('--drift', `${Math.round((Math.random() - .5) * 260)}px`);
        piece.style.setProperty('--spin', `${Math.round(Math.random() * 900 - 450)}deg`);
        piece.style.setProperty('--delay', `${Math.random() * 1.1}s`);
        piece.style.setProperty('--duration', `${2.2 + Math.random() * 1.8}s`);
        piece.style.background = palette[i % palette.length];
        piece.style.width = `${5 + Math.random() * 6}px`;
        piece.style.height = `${8 + Math.random() * 9}px`;
        layer.appendChild(piece);
      }
    }
    const label = document.createElement('span');
    label.className = 'zf-celebration-label';
    label.textContent = language === 'vi' ? 'KẾT QUẢ ĐÃ ĐƯỢC GHI NHẬN' : 'FINDINGS RECORDED';
    layer.appendChild(label);
    document.body.appendChild(layer);
    window.setTimeout(() => layer.classList.add('is-fading'), 4200);
    window.setTimeout(() => layer.remove(), 4900);
  }

  function render() {
    const copy = stories[language];
    const pages = getCurrentPages();
    const page = pages[index];
    document.documentElement.lang = language;
    $('story-kind').textContent = copy.kind[type];
    $('story-page').textContent = `${String(index + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`;
    $('story-eyebrow').textContent = page.eyebrow;
    $('story-title').textContent = page.title;
    $('story-text').textContent = page.text;
    $('story-progress').style.width = `${(index + 1) / pages.length * 100}%`;
    $('story-prev').disabled = index === 0;
    $('story-prev').textContent = copy.prev;
    $('story-next').textContent = index === pages.length - 1 ? (type === 'prologue' ? copy.start : copy.back) : copy.next;
    $('skip-story').textContent = copy.skip;
    $('story-language').textContent = language === 'vi' ? 'VI / EN' : 'EN / VI';
    $('story-art').innerHTML = `<span>ASTER CITY / ${type === 'prologue' ? 'ORIGIN FILE' : 'CLOSED FILE'}</span><strong>${type === 'prologue' ? 'FILE<br>ZERO' : 'CASE<br>CLOSED'}</strong><i>${type === 'prologue' ? 'CLASSIFIED · 23:47' : 'TRUTH RECORDED'}</i>`;
    renderResultCelebration();
  }
  function finish() {
    if (type === 'prologue') { localStorage.setItem('zeroFile.prologueSeen', '1'); location.href = 'cases.html'; }
    else location.href = 'cases.html?result=solved&case=' + encodeURIComponent(caseId);
  }
  $('story-language').addEventListener('click', () => { language = language === 'vi' ? 'en' : 'vi'; localStorage.setItem('zeroFile.language', language); render(); document.dispatchEvent(new CustomEvent('zero-file-language-changed', { detail: { language } })); });
  $('story-next').addEventListener('click', () => { if (index < getCurrentPages().length - 1) { index++; render(); } else finish(); });
  $('story-prev').addEventListener('click', () => { if (index > 0) { index--; render(); } });
  $('skip-story').addEventListener('click', finish);
  document.addEventListener('keydown', event => { if (event.key === 'ArrowRight') $('story-next').click(); if (event.key === 'ArrowLeft') $('story-prev').click(); });
  async function initializeStory() {
    if (type === 'epilogue') {
      try {
        const response = await fetch('./data/cases.json');
        if (response.ok) {
          const data = await response.json();
          caseRecord = (data.cases || []).find(item => item.id === caseId) || null;
        }
      } catch (error) {
        console.warn('Unable to load case details for epilogue:', error);
      }
    }
    render();
  }
  initializeStory();
})();
